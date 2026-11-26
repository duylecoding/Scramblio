import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../../App";
import { encodeCustomPuzzle } from "../puzzles/customCodec";

describe("Scramblio App UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("loads a shared custom puzzle from URL and lets a player solve it with keyboard", async () => {
    const user = userEvent.setup();
    const code = encodeCustomPuzzle({ theme: "Pets", words: ["cat", "dog"] });
    window.history.replaceState({}, "", `/?p=${code}`);

    render(<App />);
    expect(screen.getByRole("heading", { name: "Pets" })).toBeInTheDocument();

    // Typing a letter not in the bank ("z") triggers miss feedback and adds no tile
    await user.keyboard("z");
    expect(screen.getByText(/no "Z" available/i)).toBeInTheDocument();

    // Type "cat", press Enter for new line, type "dog", press Enter to submit
    await user.keyboard("cat{Enter}dog{Enter}");

    expect(
      screen.getByRole("dialog", { name: "Puzzle Solved!" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("share-preview")).toHaveTextContent("🟩🟩");
  });

  it("opens Packs modal, selects Classic Christmas, and opens Hint panel", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /packs/i }));
    await user.click(screen.getByRole("button", { name: /christmas/i }));

    expect(
      screen.getByRole("heading", { name: "Christmas" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("puzzle-clue")).toHaveTextContent(/jolly red/i);

    await user.click(
      screen.getByRole("button", { name: /hide opening riddle/i })
    );
    expect(screen.getByText(/opening riddle hidden/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^hints$/i }));
    await user.click(screen.getByRole("button", { name: /show lengths/i }));
    expect(screen.getByText(/remaining lengths:/i)).toBeInTheDocument();
    expect(screen.getByText("9 letters")).toBeInTheDocument();
  });

  it("creates and plays a custom puzzle from the Create modal", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /create/i }));
    await user.type(screen.getByPlaceholderText(/summer picnic/i), "Colors");
    await user.type(
      screen.getByPlaceholderText(/spread the checkered cloth/i),
      "Roses and skies collide."
    );
    await user.type(screen.getByLabelText("Word 1"), "red");
    await user.type(screen.getByLabelText("Word 2"), "blue");

    await user.click(screen.getByRole("button", { name: /play now/i }));
    expect(screen.getByRole("heading", { name: "Colors" })).toBeInTheDocument();
    expect(screen.getByTestId("puzzle-clue")).toHaveTextContent(
      /roses and skies collide/i
    );
  });
});
