export default function Illustration() {
  return (
    <svg className="art" viewBox="0 0 450 190" aria-hidden="true">
      <defs>
        <pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="#d6d3d1" />
        </pattern>
        <g
          id="carton"
          stroke="#27272a"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <path fill="#fff" d="M0 0l50 -25 50 25 -50 25z" />
          <path fill="#f5f5f4" d="M0 0v55l50 25V25z" />
          <path fill="#fff" d="M50 25v55l50 -25V0z" />
          <path fill="#fbb643" d="M18 -9l14 -7 50 25v18l-14 7V16z" />
          <path fill="#fff" d="M8 23l26 13v17L8 40z" />
          <path strokeWidth="9" strokeDasharray="1 2 3 1 1 2" d="M12 33l18 9" />
          <path
            d="M84 56l10 -5m-8 1v-9m-3 5 3 -5 3 2m3 4v-9m-3 5 3 -5 3 2"
            fill="none"
          />
        </g>
      </defs>
      <path fill="url(#grid)" d="M0 0h450v190H0z" />
      <g stroke="#a8a29e" strokeWidth="1.2" fill="none" strokeDasharray="5 5">
        <path d="M16 103L204 9l215 107 -141 71M50 139l86 43 302 -151M78 60l246 123" />
      </g>
      <g stroke="#27272a" strokeWidth="1.6" strokeLinejoin="round">
        <path
          fill="#e7e5e4"
          d="M79 103l93 47 108 -54 104 52 -72 36 -106 -53 -89 44 -77 -39z"
          opacity=".55"
          stroke="none"
        />
        <use href="#carton" transform="translate(124 64) scale(.98)" />
        <use href="#carton" transform="translate(59 107) scale(.76)" />
        <g transform="translate(237 79)">
          <path fill="#fbb643" d="M0 0l67 -33 67 33v70L67 103 0 70Z" />
          <path d="M67 -33v66L0 66V0Z" fill="#df8b18" />
          <path
            d="M0 0l-21 -23 67 -33 21 23zM67 -33l21 -23 67 33 -21 23Z"
            fill="#ffcc73"
          />
          <path d="M0 0l67 33 67 -33v70l-67 33L0 70Z" fill="#ffbf50" />
          <path d="M67 33l67 -33v70l-67 33z" fill="#f5a623" />
          <path
            d="M0 0l67 33 -21 25 -67 -33ZM67 33l67 -33 21 25 -67 33Z"
            fill="#ffd689"
          />
          <path d="M15 53l23 11v15L15 68Z" fill="#fff" />
          <path d="M19 60l14 7m-14 -3 8 4" />
        </g>
        <path
          d="M293 76l9 5 18 -24"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
