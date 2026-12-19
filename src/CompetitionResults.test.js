import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import CompetitionResults from "./CompetitionResults";
import { useUser } from "./UserProvider";
import { fetchCurrentUserData, getToken } from "./utils";

jest.mock("axios");
jest.mock("./UserProvider", () => ({ useUser: jest.fn() }));
jest.mock("./utils", () => ({
  ...jest.requireActual("./utils"),
  fetchCurrentUserData: jest.fn(),
  getToken: jest.fn(),
}));

test("shows Words corrections to non-participating admins regardless of status", async () => {
  const users = [
    { _id: "one", firstName: "Submitted", lastName: "Person" },
    { _id: "two", firstName: "Review", lastName: "Person" },
    { _id: "three", firstName: "Corrected", lastName: "Person" },
    { _id: "four", firstName: "Empty", lastName: "Person" },
  ];
  const competition = {
    _id: "comp",
    name: "Test competition",
    compAdmins: ["admin"],
    compUsers: users.map((user) => user._id),
    nonRankedCompetitors: [],
    disciplines: ["5W"],
    compResults: [
      { compUser: "one", discipline: "5W", rawScore: 10, status: "submitted", additionalInfo: "1 submitted-word" },
      { compUser: "two", discipline: "5W", rawScore: 9, status: "review", additionalInfo: "2 review-word" },
      { compUser: "three", discipline: "5W", rawScore: 8, status: "corrected", additionalInfo: "3 corrected-word" },
      { compUser: "four", discipline: "5W", rawScore: 7, status: "submitted" },
    ],
  };
  useUser.mockReturnValue({ user: { userId: "admin" } });
  getToken.mockReturnValue("token");
  fetchCurrentUserData.mockResolvedValue({ role: "admin" });
  axios.mockImplementation(({ url }) =>
    Promise.resolve({
      data: url.includes("/users/public/") ? { users } : competition,
    }),
  );

  render(
    <MemoryRouter initialEntries={["/competition/comp/results"]}>
      <Routes>
        <Route path="/competition/:id/results" element={<CompetitionResults />} />
      </Routes>
    </MemoryRouter>,
  );

  fireEvent.click(await screen.findByText("5-minute Words"));

  expect(within(screen.getByText("Submitted Person").closest("tr")).getByText("Col 1: submitted-word")).toBeInTheDocument();
  expect(within(screen.getByText("Review Person").closest("tr")).getByText("Col 2: review-word")).toBeInTheDocument();
  expect(within(screen.getByText("Corrected Person").closest("tr")).getByText("Col 3: corrected-word")).toBeInTheDocument();
  expect(within(screen.getByText("Empty Person").closest("tr")).getAllByRole("cell")[3]).toBeEmptyDOMElement();
});
