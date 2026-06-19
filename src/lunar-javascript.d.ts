// Minimal ambient types for the subset of `lunar-javascript` we use.
declare module "lunar-javascript" {
  export interface EightChar {
    getYearGan(): string;
    getYearZhi(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
  }
  export interface Lunar {
    getEightChar(): EightChar;
  }
  export interface SolarInstance {
    getLunar(): Lunar;
  }
  export const Solar: {
    fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number,
    ): SolarInstance;
  };
}
