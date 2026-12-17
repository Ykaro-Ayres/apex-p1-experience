export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 40" width="52" height="35" className="mark">
      <path fill="currentColor" d="M0 39 31 1h11L12.6 39zm43-28 16 28H21l7.6-9H43l-6.5-11z" />
      <path fill="var(--orange)" d="M31 1h11l-7 9H23.6z" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <svg className="wordmark" aria-hidden="true" viewBox="0 0 618 94">
      <g fill="currentColor" transform="translate(21 1) skewX(-13)">
        <path d="M0 92 59 0h35l56 92h-34l-11-19H57l14-22h21L76 23 33 92Z" />
        <path
          fillRule="evenodd"
          d="M164 0H266Q299 0 299 32Q299 64 266 64H194V92H164ZM194 22V42H256Q268 42 268 32T256 22Z"
        />
        <path d="M320 0H440V22H350V35H432V56H350V70H440V92H320Z" />
        <path d="M456 0H497L526 28 556 0H595L547 45 597 92H555L525 62 493 92H453L504 45Z" />
      </g>
    </svg>
  )
}
