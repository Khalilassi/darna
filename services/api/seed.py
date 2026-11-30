"""Seed a development database with clearly SYNTHETIC data.

Nothing here describes a real person or a real property. All demo accounts use example.com
addresses and the shared demo password printed at the end. Listing photos come from ``seed_photos/``:
openly licensed photos of Madinaty, TMG compounds and generic interiors (credits in seed_photos/CREDITS.json);
they illustrate the property type, not the demo unit itself. Run: ``python seed.py [--reset]``.
"""
from __future__ import annotations

import io
from pathlib import Path
import random
import sys
from datetime import UTC, date, datetime, timedelta
from datetime import date as _date
from decimal import Decimal

from PIL import Image, ImageDraw
from sqlalchemy import select, text, true

from app.core.config import get_settings
from app.core.db import Base, get_engine, session_factory
from app.core.security import hash_password, sha256_hex
from app.core.storage import private_storage, public_storage
from app.models.entities import (
    ChecklistItem,
    Conversation,
    Deal,
    DealEvent,
    District,
    Document,
    Listing,
    ListingPhoto,
    ListingPriceEvent,
    Message,
    Offer,
    OwnershipClaim,
    Project,
    Property,
    SupportCase,
    User,
    VerificationRequest,
)
from app.models.enums import (
    ClaimCapacity,
    ClaimStatus,
    DealKind,
    DealStatus,
    DeliveryStatus,
    DocumentKind,
    Finishing,
    ListingPurpose,
    ListingStatus,
    OfferStatus,
    Orientation,
    PartyRole,
    PropertyType,
    Role,
    SupportCategory,
    VerificationKind,
)
from app.modules.deals import CHECKLISTS
from app.modules.listings import _refresh_denormalized

DEMO_PASSWORD = "Demo-pass-2026"
rng = random.Random(42)
NOW = datetime.now(UTC)

# Talaat Moustafa Group (TMG) residential communities, with their real neighbourhood structure.
# (slug, name_en, name_ar, city_en, city_ar, active, districts)
_AR_NUM = {1: "١", 2: "٢", 3: "٣", 4: "٤", 5: "٥", 6: "٦", 7: "٧", 8: "٨", 9: "٩", 10: "١٠", 11: "١١", 12: "١٢", 14: "١٤", 15: "١٥"}
PROJECTS = [
    # Madinaty: B* = apartment districts, V* = villa districts, Privado = gated compound (groups 91-93, 131-133).
    ("madinaty", "Madinaty", "مدينتي", "New Cairo", "القاهرة الجديدة", True, [
        *[(f"B{n}", f"B{n}", f"بي {_AR_NUM[n]}") for n in (1, 2, 3, 6, 7, 8, 10, 11, 12, 14, 15)],
        *[(f"V{n}", f"V{n}", f"في {_AR_NUM[n]}") for n in (1, 2, 3, 4)],
        ("PRIVADO", "Privado", "بريفادو"),
    ]),
    # Al Rehab: ten phases; villas mainly in phases 1, 2, 3, 6 and 10.
    ("al-rehab", "Al Rehab", "الرحاب", "New Cairo", "القاهرة الجديدة", True,
     [(f"P{n}", f"Phase {n}", f"المرحلة {_AR_NUM[n]}") for n in range(1, 11)]),
    ("noor", "Noor", "نور", "New Capital", "العاصمة الإدارية", True,
     [(f"D{n}", f"District {n}", f"الحي {_AR_NUM[n]}") for n in range(1, 5)]),
    ("celia", "Celia", "سيليا", "New Capital", "العاصمة الإدارية", True,
     [(f"D{n}", f"District {n}", f"الحي {_AR_NUM[n]}") for n in range(1, 4)]),
    ("southmed", "SouthMED", "ساوث ميد", "North Coast", "الساحل الشمالي", True,
     [(f"P{n}", f"Phase {n}", f"المرحلة {_AR_NUM[n]}") for n in range(1, 3)]),
]

# How many demo listings each project gets, its price level vs. Madinaty, share of units still under
# construction, and which districts hold villas (None = any).
PROJECT_MIX = {
    "madinaty": dict(count=20, price=1.0, off_plan=0.15),
    "al-rehab": dict(count=10, price=0.9, off_plan=0.0),
    "noor": dict(count=4, price=0.75, off_plan=1.0),
    "celia": dict(count=4, price=0.85, off_plan=0.9),
    "southmed": dict(count=4, price=1.6, off_plan=1.0),
}
VILLA_DISTRICTS = {"madinaty": ("V1", "V2", "V3", "V4"), "al-rehab": ("P1", "P2", "P3", "P6", "P10")}
APT_DISTRICTS = {"madinaty": ("B1", "B2", "B3", "B6", "B7", "B8", "B10", "B11", "B12", "B14", "B15"),
                 "al-rehab": ("P1", "P2", "P3", "P4", "P5", "P7", "P9", "P10")}
BUSY_APT_DISTRICTS = {"madinaty": ("B2", "B3", "B6", "B8")}  # dense enough for market summaries

# Arabic-first market: owners mostly write in Arabic; a few English titles keep the bilingual UI honest.
_AR_ROOMS = {2: "غرفتين", 3: "٣ غرف", 4: "٤ غرف"}
TITLES = {
    PropertyType.apartment: ["شقة {r} بإطلالة على الحديقة", "شقة {r} هادئة قريبة من الخدمات", "شقة {r} مجددة بالكامل بجوار البارك",
                             "شقة {r} واجهة بحرية ودور متوسط", "Bright {b}-bedroom apartment with garden view"],
    PropertyType.duplex: ["دوبلكس {r} مع روف خاص", "دوبلكس واسع {r} وتراس كبير"],
    PropertyType.penthouse: ["بنتهاوس {r} بإطلالة مفتوحة", "Top-floor {b}-bedroom penthouse with open view"],
    PropertyType.villa: ["فيلا مستقلة {r} بحديقة خاصة", "فيلا {r} قريبة من النادي"],
    PropertyType.townhouse: ["تاون هاوس ناصية {r} قريب من النادي", "تاون هاوس {r} بحديقة"],
    PropertyType.twin_house: ["توين هاوس {r} بحديقة وجراج", "توين هاوس ناصية {r} على مساحة خضراء"],
}
DESCRIPTIONS = [
    "إعلان تجريبي لأغراض العرض. الوحدة قريبة من المدارس والمول ومحطة الأتوبيس، والمنطقة هادئة ومليئة بالمساحات الخضراء. "
    "الأرقام توضيحية وليست بيانات سوق حقيقية.",
    "إعلان تجريبي. تشطيب ممتاز، مطبخ مجهز، وتكييفات في الغرف. الجراج متاح والأمن على مدار الساعة. "
    "الأرقام توضيحية وليست بيانات سوق حقيقية.",
    "إعلان تجريبي. الوحدة بحالة جيدة جدًا وجاهزة للسكن فورًا، قريبة من النادي والخدمات اليومية. "
    "الأرقام توضيحية وليست بيانات سوق حقيقية.",
]
EN_DESCRIPTION = ("Synthetic demo listing for development. Close to schools, services and green areas. "
                  "Figures are illustrative and not real market data.")
PALETTE = [(46, 94, 78), (189, 140, 86), (92, 118, 140), (160, 98, 82), (110, 128, 96), (70, 80, 110)]


PHOTO_DIR = Path(__file__).with_name("seed_photos")


def _pool(name: str) -> list[Path]:
    return sorted((PHOTO_DIR / name).glob("*.jpg"))


# Photos that actually show a given project (see seed_photos/CREDITS.json); other listings use the generic pools.
PROJECT_EXTERIORS = {
    ("madinaty", False): ["apartment_exterior/01.jpg"],
    ("al-rehab", False): ["apartment_exterior/02.jpg", "apartment_exterior/03.jpg"],
    ("al-rehab", True): ["villa_exterior/01.jpg"],
    ("southmed", True): ["villa_exterior/03.jpg", "villa_exterior/04.jpg", "villa_exterior/05.jpg", "villa_exterior/06.jpg"],
}


def listing_photo_files(ptype: PropertyType, i: int, project: str = "madinaty") -> list[Path]:
    """Exterior matching the project and property type first, then rooms; Madinaty listings may end with a community shot."""
    detached = ptype in (PropertyType.villa, PropertyType.twin_house, PropertyType.townhouse)
    pools = {n: _pool(n) for n in ("apartment_exterior", "villa_exterior", "terrace", "living", "kitchen", "bedroom", "bathroom", "community")}
    if not pools["living"]:
        return []
    own = [PHOTO_DIR / f for f in PROJECT_EXTERIORS.get((project, detached), []) if (PHOTO_DIR / f).exists()]
    generic = pools["villa_exterior" if detached else "apartment_exterior"]
    ext = own if own and (i % 2 == 0 or len(own) > 1) else generic
    files = [ext[i % len(ext)]]
    if ptype in (PropertyType.penthouse, PropertyType.duplex) and pools["terrace"]:
        files.append(pools["terrace"][0])
    for room in ("living", "kitchen", "bedroom", "bathroom"):
        files.append(pools[room][(i * 3 + len(files)) % len(pools[room])])
    files = files[: rng.randint(4, len(files))]
    if project == "madinaty" and i % 3 == 0 and pools["community"]:
        files.append(pools["community"][i // 3 % len(pools["community"])])
    return files


def synthetic_photo(seed: int) -> bytes:
    """Abstract illustration (sky, building blocks, lawn). Clearly not a photo of a real unit."""
    r = random.Random(seed)
    w, h = 1200, 800
    img = Image.new("RGB", (w, h), (214, 228, 238))
    d = ImageDraw.Draw(img)
    for y in range(h // 2):
        t = y / (h / 2)
        d.line([(0, y), (w, y)], fill=(int(186 + 40 * t), int(212 + 20 * t), int(236 + 10 * t)))
    d.rectangle([0, int(h * 0.72), w, h], fill=(122, 160, 104))
    base = r.choice(PALETTE)
    x = 80
    while x < w - 120:
        bw, bh = r.randint(160, 280), r.randint(260, 460)
        tone = tuple(min(255, c + r.randint(-15, 40)) for c in base)
        top = int(h * 0.72) - bh
        d.rectangle([x, top, x + bw, int(h * 0.72)], fill=tone)
        for wy in range(top + 24, int(h * 0.72) - 40, 54):
            for wx in range(x + 18, x + bw - 30, 46):
                d.rectangle([wx, wy, wx + 24, wy + 30], fill=(236, 240, 232))
        x += bw + r.randint(20, 60)
    d.text((24, h - 36), "SYNTHETIC SAMPLE IMAGE", fill=(255, 255, 255))
    out = io.BytesIO()
    img.save(out, format="JPEG", quality=82)
    return out.getvalue()


def money(v: int, prov: str = "seller_provided") -> dict:
    return {"amount": str(Decimal(v)), "provenance": prov}


def sale_terms(area: Decimal, installments: bool, level: float = 1.0) -> dict:
    ppsqm = int(rng.randint(38000, 62000) * level)
    paid_base = int(area * ppsqm)
    if not installments:
        price = round(paid_base, -4)
        return {"payment_mode": "cash", "owner_cash_price": money(price),
                "maintenance_deposit_due": money(round(price * 0.05, -3)) if rng.random() < 0.3 else None,
                "maintenance_payer": "buyer",
                "fees": [{"code": "transfer_fee", "value": {"provenance": "unknown"}, "payer": "buyer"}]}
    paid = round(paid_base * rng.uniform(0.35, 0.6), -4)
    premium = round(paid_base * rng.uniform(0.08, 0.2), -4)
    remaining = paid_base - paid
    n = rng.choice([8, 12, 16, 20])
    each = round(remaining / n, -3)
    start = date.today().replace(day=1)
    insts = []
    for i in range(n):
        due = (start + timedelta(days=95 * (i + 1))).replace(day=1)
        insts.append({"due_date": due.isoformat(), "amount": str(each), "schedule": "unit"})
    overdue = rng.random() < 0.25
    if overdue:
        insts.insert(0, {"due_date": (start - timedelta(days=60)).isoformat(), "amount": str(each), "schedule": "unit"})
    if rng.random() < 0.3:
        insts.append({"due_date": (start + timedelta(days=200)).isoformat(), "amount": "45000", "schedule": "garage"})
    return {"payment_mode": "installments", "owner_cash_price": money(paid + premium), "paid_to_developer": money(paid),
            "installments": insts, "overdue_payer": rng.choice(["seller", "buyer", "included_in_price"]) if overdue else "seller",
            "maintenance_deposit_due": money(round(paid_base * 0.08, -3)), "maintenance_payer": "buyer",
            "fees": [{"code": "transfer_fee", "value": {"provenance": "unknown"}, "payer": "buyer"}]}


def rent_terms(area: Decimal, furnished: bool, level: float = 1.0) -> dict:
    rent = round(int(area) * rng.randint(120, 220) * level * (1.25 if furnished else 1), -3)
    return {"monthly_rent": str(rent), "security_deposit_months": "1", "advance_months": rng.choice([1, 3]),
            "min_lease_months": 12, "furnished": furnished, "utilities_included": False,
            "annual_increase_pct": "10", "available_from": (date.today() + timedelta(days=rng.randint(0, 45))).isoformat()}


def main(reset: bool) -> None:
    engine = get_engine()
    if reset:
        names = ", ".join(f'"{t.name}"' for t in Base.metadata.sorted_tables)
        with engine.begin() as c:
            c.execute(text(f"TRUNCATE {names} RESTART IDENTITY CASCADE"))
    db = session_factory()()
    if db.scalar(select(Project.id).limit(1)):
        print("Database already seeded (use --reset to wipe and reseed).")
        return
    get_settings().storage_dir.mkdir(parents=True, exist_ok=True)

    districts: dict[str, list[District]] = {}
    projects: dict[str, Project] = {}
    for slug, en, ar, city_en, city_ar, active, ds in PROJECTS:
        p = Project(slug=slug, name_en=en, name_ar=ar, city_en=city_en, city_ar=city_ar, is_active=active)
        db.add(p)
        db.flush()
        projects[slug] = p
        districts[slug] = []
        for code, den, dar in ds:
            d = District(project_id=p.id, code=code, name_en=den, name_ar=dar)
            db.add(d)
            districts[slug].append(d)
    db.flush()

    pw = hash_password(DEMO_PASSWORD)

    def user(email, name, role=Role.member, verified=True, locale="en"):
        u = User(email=email, full_name=name, password_hash=pw, role=role, locale=locale, not_broker_attested_at=NOW,
                 identity_verified_at=NOW if verified else None)
        db.add(u)
        return u

    # Synthetic people (names marked "تجريبي" = demo); no real person is described.
    admin = user("admin@example.com", "مدير النظام (تجريبي)", Role.admin, locale="ar")
    reviewer = user("reviewer@example.com", "مراجع التوثيق (تجريبي)", Role.reviewer, locale="ar")
    user("support@example.com", "فريق الدعم (تجريبي)", Role.support, locale="ar")
    owners = [user("owner@example.com", "عمر المالك (تجريبي)", locale="ar"), user("owner2@example.com", "منى المالكة (تجريبي)", locale="ar"),
              user("owner3@example.com", "كريم المالك (تجريبي)", locale="ar")]
    buyer = user("buyer@example.com", "باسم المشتري (تجريبي)", verified=False, locale="ar")
    tenant = user("tenant@example.com", "تالا المستأجرة (تجريبي)", verified=False, locale="ar")
    newowner = user("newowner@example.com", "نادية مالكة جديدة (تجريبي)", verified=False, locale="ar")
    db.flush()

    mad = districts["madinaty"]
    plan = [slug for slug, mix in PROJECT_MIX.items() for _ in range(mix["count"])]
    created = 0
    for i, slug in enumerate(plan):
        owner = owners[i % len(owners)]
        mix, by_code = PROJECT_MIX[slug], {d.code: d for d in districts[slug]}
        if slug == "southmed":  # coastal: villas, twin houses and marina apartments
            ptype = rng.choice([PropertyType.villa, PropertyType.twin_house, PropertyType.apartment])
        else:
            ptype = rng.choices([PropertyType.apartment, PropertyType.duplex, PropertyType.penthouse, PropertyType.villa,
                                 PropertyType.twin_house, PropertyType.townhouse], weights=[10, 2, 1, 2, 1, 2])[0]
        detached = ptype in (PropertyType.villa, PropertyType.twin_house, PropertyType.townhouse)
        group = str(rng.randint(1, 140))
        if slug == "madinaty" and i % 5 == 4:  # every fifth Madinaty listing sits inside Privado
            district = by_code["PRIVADO"]
            group = rng.choice(["91", "92", "93", "131", "132", "133"])
        else:
            codes = VILLA_DISTRICTS.get(slug) if detached else (
                BUSY_APT_DISTRICTS.get(slug) if rng.random() < 0.7 and slug in BUSY_APT_DISTRICTS else APT_DISTRICTS.get(slug))
            district = by_code[rng.choice(codes)] if codes else rng.choice(districts[slug])
        beds = {PropertyType.villa: rng.choice([4, 5]), PropertyType.twin_house: 4, PropertyType.townhouse: 3,
                PropertyType.penthouse: 3, PropertyType.duplex: 4}.get(ptype, rng.choice([2, 3, 3, 4]))
        area = Decimal({PropertyType.villa: rng.randint(300, 560), PropertyType.twin_house: rng.randint(260, 330),
                        PropertyType.townhouse: rng.randint(220, 290)}.get(ptype, rng.randint(85, 230)))
        building = f"V{rng.randint(1, 600)}" if detached else str(rng.randint(1, 60))
        unit = None if detached else str(rng.randint(1, 4) * 10 + rng.randint(1, 4))
        prop = Property(
            project_id=projects[slug].id, district_id=district.id, group_code=group, building_code=building, unit_code=unit,
            floor=None if detached else rng.randint(0, 5), identity_key=f"{district.code}|{group}|{building}|{unit or '-'}",
            property_type=ptype, area_sqm=area, garden_sqm=Decimal(rng.randint(40, 200)) if detached or rng.random() < 0.2 else None,
            bedrooms=beds, bathrooms=max(1, beds - rng.choice([0, 1])), finishing=rng.choice(list(Finishing)),
            delivery_status=DeliveryStatus.under_construction if rng.random() < mix["off_plan"] else DeliveryStatus.ready,
            orientation=rng.choice(list(Orientation)), created_by_id=owner.id, identity_confirmed_at=NOW,
        )
        db.add(prop)
        db.flush()
        claim = OwnershipClaim(property_id=prop.id, claimant_id=owner.id, capacity=ClaimCapacity.owner, status=ClaimStatus.approved,
                               reviewer_id=reviewer.id, decided_at=NOW, decision_note="Synthetic seed approval")
        db.add(claim)
        db.flush()
        purpose = rng.choices([ListingPurpose.sale, ListingPurpose.rent, ListingPurpose.sale_and_rent], weights=[6, 4, 1])[0]
        if prop.delivery_status == DeliveryStatus.under_construction:
            purpose = ListingPurpose.sale  # off-plan units cannot be rented yet
        furnished = rng.random() < 0.4
        listing = Listing(
            property_id=prop.id, owner_id=owner.id, claim_id=claim.id, purpose=purpose,
            title=(title := rng.choice(TITLES[ptype]).format(b=beds, r=_AR_ROOMS.get(beds, f"{beds} غرف"))),
            description=EN_DESCRIPTION if title.isascii() else rng.choice(DESCRIPTIONS),
            sale_terms=sale_terms(area, mix["off_plan"] > 0.5 or rng.random() < 0.55, mix["price"]) if purpose != ListingPurpose.rent else None,
            rent_terms=rent_terms(area, furnished, mix["price"]) if purpose != ListingPurpose.sale else None,
            status=ListingStatus.active, published_at=NOW - timedelta(days=rng.randint(0, 40)), version=1, approved_version=1,
            featured_until=NOW + timedelta(days=7) if i in (2, 9) else None, view_count=rng.randint(0, 300),
        )
        listing.property = prop
        _refresh_denormalized(listing)
        db.add(listing)
        db.flush()
        db.add(ListingPriceEvent(listing_id=listing.id, property_id=prop.id, project_id=prop.project_id, district_id=prop.district_id,
                                 property_type=prop.property_type, area_sqm=prop.area_sqm, kind="listed",
                                 sale_cash_price=listing.sale_cash_price, sale_known_total=listing.sale_known_total,
                                 monthly_rent=listing.monthly_rent, created_at=listing.published_at))
        photos = [f.read_bytes() for f in listing_photo_files(ptype, i, slug)] or [synthetic_photo(i * 10 + p) for p in range(rng.randint(3, 5))]
        for pos, data in enumerate(photos):
            key, w, h = public_storage().put_image(data)
            db.add(ListingPhoto(listing_id=listing.id, storage_key=key, width=w, height=h, position=pos))
        created += 1
    _review_and_activity_samples(db, owners, buyer, newowner, mad, projects["madinaty"])
    _conversations_and_deals(db, owners, buyer, tenant)
    db.commit()
    print(f"Seeded {created} synthetic listings. Demo accounts (password: {DEMO_PASSWORD}):")
    for e in ("admin@example.com", "reviewer@example.com", "support@example.com", "owner@example.com", "owner2@example.com",
              "buyer@example.com", "tenant@example.com", "newowner@example.com"):
        print("  ", e)
    _ = admin


def _synthetic_doc(db, owner: User, kind: DocumentKind) -> Document:
    data = b"%PDF-1.4\n% SYNTHETIC DEMO DOCUMENT - not a real record\n"
    doc = Document(owner_id=owner.id, kind=kind, storage_key=private_storage().put(data), original_name=f"demo-{kind.value}.pdf",
                   content_type="application/pdf", size_bytes=len(data), sha256=sha256_hex(data),
                   retain_until=_date.today() + timedelta(days=365))
    db.add(doc)
    db.flush()
    return doc


def _review_and_activity_samples(db, owners, buyer, newowner, mad, project) -> None:
    """Pending work for the admin console and an active negotiation for the buyer demo."""
    # 1. Pending identity verification + pending ownership claim for the new owner.
    nid = _synthetic_doc(db, newowner, DocumentKind.national_id)
    db.add(VerificationRequest(user_id=newowner.id, kind=VerificationKind.identity, document_ids=[str(nid.id)],
                               note="Synthetic demo submission"))
    prop = Property(project_id=project.id, district_id=next(d for d in mad if d.code == "B6").id, group_code="88", building_code="14", unit_code="23", floor=2,
                    identity_key="B6|88|14|23", property_type=PropertyType.apartment, area_sqm=Decimal("132"),
                    bedrooms=3, bathrooms=2, finishing=Finishing.semi_finished, delivery_status=DeliveryStatus.ready,
                    orientation=Orientation.north, created_by_id=newowner.id)
    db.add(prop)
    db.flush()
    claim = OwnershipClaim(property_id=prop.id, claimant_id=newowner.id, capacity=ClaimCapacity.owner)
    db.add(claim)
    db.flush()
    contract = _synthetic_doc(db, newowner, DocumentKind.ownership_contract)
    db.add(VerificationRequest(user_id=newowner.id, kind=VerificationKind.ownership, claim_id=claim.id,
                               document_ids=[str(contract.id)], note="Synthetic demo claim"))

    # 2. A listing waiting for moderation (owner is verified).
    listing = db.scalar(select(Listing).where(Listing.owner_id == owners[2].id).order_by(Listing.created_at.desc()))
    if listing:
        listing.status = ListingStatus.pending_review
        listing.approved_version = None
        listing.published_at = None

    # 4. Synthetic service providers (verified for the demo; not real businesses).
    from app.models.entities import ServiceProvider
    from app.models.enums import ServiceCategory

    for cat, en, ar, disclosure in (
        (ServiceCategory.lawyer, "Demo Legal Partners (synthetic)", "شركاء قانونيون تجريبيون", True),
        (ServiceCategory.notary_services, "Demo Registry Assist (synthetic)", "مساعدة تسجيل تجريبية", False),
        (ServiceCategory.surveyor, "Demo Property Inspect (synthetic)", "فحص عقاري تجريبي", False),
        (ServiceCategory.mover, "Demo Movers (synthetic)", "نقل أثاث تجريبي", True),
        (ServiceCategory.cleaning, "Demo Cleaning Co (synthetic)", "شركة تنظيف تجريبية", False),
    ):
        db.add(ServiceProvider(
            category=cat, name_en=en, name_ar=ar,
            description_en="Synthetic provider for development. Not a real business.",
            description_ar="مزود تجريبي لأغراض التطوير. ليس نشاطًا حقيقيًا.",
            email=f"{cat.value}@example.com", license_number=f"SYN-{cat.value.upper()}",
            referral_fee_disclosure_en="Darna may receive a fixed referral fee if you hire this provider." if disclosure else None,
            referral_fee_disclosure_ar="قد تحصل دارنا على رسوم إحالة ثابتة إذا تعاملت مع هذا المزود." if disclosure else None,
            verified_at=NOW, is_active=True,
        ))

    # 5. A support case.
    db.add(SupportCase(reporter_id=buyer.id, category=SupportCategory.broker_report, subject_type="listing",
                       description="Synthetic demo report: caller said they represent an agency."))


def _conversations_and_deals(db, owners, buyer, tenant) -> None:
    """Arabic conversations and negotiations so Messages and Deals are populated for the buyer, tenant and owners."""

    def pick(owner, *, rent: bool, skip=()):
        col = Listing.monthly_rent if rent else Listing.sale_cash_price
        q = select(Listing).where(Listing.status == ListingStatus.active, col.is_not(None), Listing.id.not_in(skip) if skip else true())
        return db.scalar(q.where(Listing.owner_id == owner.id).order_by(Listing.created_at)) or db.scalar(q.order_by(Listing.created_at))

    def chat(listing, party, lines, unread_last=False):
        conv = Conversation(listing_id=listing.id, buyer_id=party.id, owner_id=listing.owner_id)
        db.add(conv)
        db.flush()
        for n, (who, body, hours_ago) in enumerate(lines):
            at = NOW - timedelta(hours=hours_ago)
            last = n == len(lines) - 1
            db.add(Message(conversation_id=conv.id, sender_id=party.id if who == "p" else listing.owner_id, body=body,
                           created_at=at, read_at=None if (last and unread_last) else at + timedelta(minutes=5)))
            conv.last_message_at = at
        return conv

    def open_deal(listing, party, kind):
        deal = Deal(listing_id=listing.id, kind=kind, buyer_id=party.id, owner_id=listing.owner_id, confirmations={})
        db.add(deal)
        db.flush()
        for i, (code, who, req) in enumerate(CHECKLISTS[kind]):
            db.add(ChecklistItem(deal_id=deal.id, code=code, responsible=who, required_for=req, position=i))
        db.add(DealEvent(deal_id=deal.id, actor_id=party.id, type="deal.opened", data={"kind": kind.value}))
        return deal

    used: list = []
    # 1. Buyer ↔ owner 1: sale negotiation, buyer's offer waiting for the owner.
    sale1 = pick(owners[0], rent=False)
    if sale1:
        used.append(sale1.id)
        chat(sale1, buyer, [
            ("p", "السلام عليكم، هل الشقة ما زالت متاحة؟", 30),
            ("o", "وعليكم السلام، نعم متاحة. تحب تحدد ميعاد معاينة؟", 29),
            ("p", "تمام، ممكن يوم الخميس الساعة ٥ مساءً؟", 27),
            ("o", "مناسب جدًا، في انتظارك.", 26),
            ("p", "شكرًا على المعاينة، أرسلت لك عرضًا من خلال التطبيق.", 3),
        ])
        deal = open_deal(sale1, buyer, DealKind.sale)
        amount = (sale1.sale_cash_price * Decimal("0.94")).quantize(Decimal("1000"))
        db.add(Offer(deal_id=deal.id, made_by=PartyRole.buyer, author_id=buyer.id, amount=amount, terms={},
                     message="عرض مبدئي بعد المعاينة، والدفع كاش.", status=OfferStatus.pending, expires_at=NOW + timedelta(hours=60)))

    # 2. Buyer ↔ owner 2: owner countered, waiting for the buyer.
    sale2 = pick(owners[1], rent=False, skip=used)
    if sale2:
        used.append(sale2.id)
        chat(sale2, buyer, [
            ("p", "مساء الخير، هل السعر قابل للتفاوض؟", 50),
            ("o", "مساء النور، في حدود بسيطة. قدّم عرضك وسأرد عليك.", 48),
            ("o", "أرسلت لك عرضًا مقابلًا، أتمنى يكون مناسبًا.", 2),
        ], unread_last=True)
        deal = open_deal(sale2, buyer, DealKind.sale)
        first = Offer(deal_id=deal.id, made_by=PartyRole.buyer, author_id=buyer.id,
                      amount=(sale2.sale_cash_price * Decimal("0.88")).quantize(Decimal("1000")), terms={},
                      message="هذا أفضل عرض لدي حاليًا.", status=OfferStatus.countered, expires_at=NOW + timedelta(hours=24))
        db.add(first)
        db.flush()
        db.add(Offer(deal_id=deal.id, made_by=PartyRole.owner, author_id=sale2.owner_id,
                     amount=(sale2.sale_cash_price * Decimal("0.96")).quantize(Decimal("1000")), terms={},
                     message="أقدر أنزل للسعر ده كحد أقصى.", status=OfferStatus.pending, expires_at=NOW + timedelta(hours=48),
                     parent_offer_id=first.id))
        db.add(DealEvent(deal_id=deal.id, actor_id=sale2.owner_id, type="offer.countered", data={}))

    # 3. Tenant ↔ owner 1: rental negotiation for 12 months.
    rent1 = pick(owners[0], rent=True, skip=used)
    if rent1:
        used.append(rent1.id)
        chat(rent1, tenant, [
            ("p", "مرحبًا، أبحث عن إيجار لمدة سنة. هل الوحدة مفروشة؟", 20),
            ("o", "أهلًا بك، الوحدة كما هو موضح في الإعلان. متى تحب المعاينة؟", 18),
            ("p", "عاينتها اليوم وأعجبتني، أرسلت عرض إيجار لمدة ١٢ شهرًا.", 1),
        ], unread_last=True)
        deal = open_deal(rent1, tenant, DealKind.rent)
        db.add(Offer(deal_id=deal.id, made_by=PartyRole.buyer, author_id=tenant.id, amount=rent1.monthly_rent,
                     terms={"lease_months": 12, "start_date": (NOW + timedelta(days=20)).date().isoformat()},
                     message="أرغب في البدء أول الشهر القادم.", status=OfferStatus.pending, expires_at=NOW + timedelta(hours=72)))

    # 4. Buyer ↔ owner 3: question only, unread reply.
    other = pick(owners[2], rent=False, skip=used)
    if other:
        chat(other, buyer, [
            ("p", "هل يوجد جراج خاص بالوحدة؟", 8),
            ("o", "نعم، يوجد جراج خاص ومخزن صغير.", 6),
        ], unread_last=True)


if __name__ == "__main__":
    main(reset="--reset" in sys.argv)
