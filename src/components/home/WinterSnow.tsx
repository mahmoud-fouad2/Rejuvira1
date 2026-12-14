import styles from "./WinterSnow.module.css";

// Horizontal position (%), diameter (px), duration and elapsed time (seconds).
// Negative delays distribute the snow from the first frame without client JS.
const flakes = [
  [4, 16, 24, 5],
  [93, 6, 17, 10],
  [22, 5, 20, 15],
  [78, 5, 25, 2],
  [87, 17, 27, 8],
  [9, 6, 19, 11],
  [60, 5, 22, 13],
  [37, 5, 23, 7],
  [16, 7, 20, 2],
  [53, 16, 25, 16],
  [34, 4, 19, 7],
  [97, 5, 23, 4],
  [72, 7, 18, 13],
  [47, 5, 26, 6],
  [3, 4, 22, 16],
  [63, 14, 28, 4],
  [84, 5, 21, 11],
  [29, 6, 24, 21],
  [56, 4, 20, 8],
  [12, 13, 26, 18],
] as const;

export function WinterSnow() {
  return (
    <div className={styles.snow} aria-hidden="true">
      {flakes.map(([left, size, duration, elapsed]) => (
        <i
          key={left}
          style={{
            left: `${left}%`,
            width: size,
            animationDuration: `${duration}s`,
            animationDelay: `-${elapsed}s`,
          }}
        >
          {size > 10 && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              {[0, 60, 120].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle} 12 12)`}
                  d="M12 1v22M9 4l3 3 3-3M9 20l3-3 3 3"
                />
              ))}
            </svg>
          )}
        </i>
      ))}
    </div>
  );
}

export function WinterYear({ year }: { year: number }) {
  return (
    <bdi className={styles.year} dir="ltr">
      {year}
    </bdi>
  );
}
