import { describe, expect, it } from "vitest";
import { formatDate, parseFilingDate, parseFinancialYear } from "../../src/utils/dates";

describe("parseFilingDate", () => {
  it.each([
    ["2019-10-29", "2019-10-29"],
    ["29/10/2019", "2019-10-29"],
    ["05/05/2020", "2020-05-05"],
    ["2020-02-29", "2020-02-29"],
    ["2000-02-29", "2000-02-29"],
  ])("reads %s", (raw, expected) => expect(parseFilingDate(raw)).toBe(expected));

  it.each(["2019-02-29", "1900-02-29", "31/04/2020", "10/29/2019", "2020-00-10", "2020-13-01", "2020-01-00", "2020-1-5", "05/04/2020", "29-10-2019", "", null, 20191029])(
    "rejects %s", (raw) => expect(parseFilingDate(raw)).toBeNull());
});

describe("parseFinancialYear", () => {
  it.each(["2016-17", "1999-00"])("reads %s", (raw) => expect(parseFinancialYear(raw)).toBe(raw));
  it.each(["2016-18", "2016-2017", "2016", "16-17", "", null])("rejects %s", (raw) =>
    expect(parseFinancialYear(raw)).toBeNull());
});

it("formats a canonical date", () => expect(formatDate("2020-01-05")).toBe("5 Jan 2020"));
