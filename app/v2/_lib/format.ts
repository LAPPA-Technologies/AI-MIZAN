/** Money in Western digits, the way Moroccan payslips and banks show it. */
export const dh = (n: number) => Math.round(n).toLocaleString("en-US");
