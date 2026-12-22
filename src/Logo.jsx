// Kripalu Child Care: a heart that holds a sleeping child.
export const Mark = () => (
  <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="kcc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9a5a" /><stop offset=".55" stopColor="#ee2f52" /><stop offset="1" stopColor="#b80f4a" /></linearGradient></defs>
    <path d="M32 60C12 46 3 35 3 22.500 3 12.500 10.500 5 19.500 5 25 5 29.500 7.800 32 12c2.500-4.200 7-7 12.500-7C53.500 5 61 12.500 61 22.500 61 35 52 46 32 60Z" fill="url(#kcc)" />
    <circle cx="22.500" cy="24" r="8" fill="#fff" />
    <path d="M18.600 24.400q1.500 1.500 3 0M24 24.400q1.500 1.500 3 0" fill="none" stroke="#b80f4a" strokeWidth="1.400" strokeLinecap="round" />
    <path d="M15 35.500c5.500 3.300 12 1.900 16.500-3.200 4.200-4.800 9.800-6.900 14.600-4.500 5.300 2.700 5.800 9.300 1.700 14C43.400 46.900 36 49.300 29 47.600 21.800 45.800 16.600 41.500 15 35.500Z" fill="#fff" />
    <path d="M29.500 41.500c6 .8 11-1.500 14.300-6.300" fill="none" stroke="#ffb8a0" strokeWidth="2.200" strokeLinecap="round" />
    <path d="M45.200 11.500v9M40.700 16h9" stroke="#fff" strokeWidth="3.600" strokeLinecap="round" />
  </svg>
)
export default function Logo() {
  return <span className="logo"><Mark /><span><b>Kripalu</b><i>Child Care</i></span></span>
}
