import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { BrandMark, Logo } from "../components/Brand";
import { ListingCard } from "../components/ListingCard";
import { PriceBreakdown, ProvenanceLegend } from "../components/PriceBreakdown";
import { ListSkeleton } from "../components/Skeleton";
import { card, sale } from "./fixtures";

describe("Darna by Evo Space redesign", () => {
  it("renders the brand mark and endorsed lockup with accessible names", async () => {
    await render(<Logo endorsed />);
    expect(screen.getByLabelText("Darna by Evo Space")).toBeTruthy();
    expect(screen.getByText("by Evo Space")).toBeTruthy();
    await render(<BrandMark />);
    expect(screen.getAllByRole("image").length).toBeGreaterThan(0);
  });

  it("announces skeleton loading to assistive tech", async () => {
    await render(<ListSkeleton count={2} />);
    expect(screen.getByLabelText("Loading…")).toBeTruthy();
  });

  it("offers compare as a separate control from the card press", async () => {
    const onPress = jest.fn();
    const onCompare = jest.fn();
    await render(<ListingCard listing={card} onPress={onPress} compared={false} onToggleCompare={onCompare} />);
    await fireEvent.press(screen.getByTestId(`compare-${card.id}`));
    expect(onCompare).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("draws the at-signing vs later bar only when the API parts add up to the known total", async () => {
    const { rerender } = await render(<PriceBreakdown sale={sale} />);
    const consistent = Math.abs(Number(sale.initial_cash_required) + Number(sale.future_liabilities) - Number(sale.known_total_cost)) <= 1;
    expect(!!screen.queryByTestId("composition")).toBe(consistent && Number(sale.future_liabilities) > 0);
    await rerender(<PriceBreakdown sale={{ ...sale, known_total_cost: String(Number(sale.known_total_cost) + 50000) }} />);
    expect(screen.queryByTestId("composition")).toBeNull();
  });

  it("explains all four provenance labels", async () => {
    await render(<ProvenanceLegend />);
    for (const label of ["Verified", "Seller provided", "Estimate", "Unknown"]) expect(screen.getByText(label)).toBeTruthy();
  });
});
