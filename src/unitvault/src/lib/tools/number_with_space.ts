export default function numberWithSpaces(x: number): string {
    return x.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}