const { calculateBullsAndCows } = require("./bullsAndCows");

describe("calculateBullsAndCows (Lab 4)", () => {
  test("обычный случай: частичные совпадения быков и коров", () => {
    expect(calculateBullsAndCows("1234", "1325")).toEqual({ bulls: 1, cows: 2 });
  });

  test("краевой случай: полное совпадение (4 быка, 0 коров)", () => {
    expect(calculateBullsAndCows("5829", "5829")).toEqual({ bulls: 4, cows: 0 });
  });

  test("случай без совпадений (0 быков, 0 коров)", () => {
    expect(calculateBullsAndCows("1234", "5678")).toEqual({ bulls: 0, cows: 0 });
  });

  test("корректный учёт повторяющихся цифр без двойного счёта", () => {
    expect(calculateBullsAndCows("1122", "1211")).toEqual({ bulls: 1, cows: 2 });
  });

  test("некорректные входные данные: не 4 цифры", () => {
    expect(() => calculateBullsAndCows("1234", "12a4")).toThrow("4-digit strings");
    expect(() => calculateBullsAndCows("1234", "12")).toThrow("4-digit strings");
  });

  test("некорректные входные данные: нестроковый тип", () => {
    expect(() => calculateBullsAndCows(1234, "1234")).toThrow(TypeError);
  });
});
