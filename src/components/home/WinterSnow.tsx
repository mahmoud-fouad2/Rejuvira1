import styles from "./WinterSnow.module.css";

// Horizontal position (%), diameter (px), duration and elapsed time (seconds).
// Negative delays distribute the snow from the first frame without client JS.
const flakes = [
  // Start with a complete mobile composition, with larger crystals at the sides.
  [4, 25, 14, 2],
  [93, 8, 10, 6],
  [22, 7, 13, 9],
  [78, 9, 15, 1],
  [87, 23, 16, 4],
  [9, 9, 12, 6],
  [60, 7, 14, 8],
  [37, 6, 11, 3],
  [16, 18, 13, 0.5],
  [53, 20, 15, 9],
  [34, 7, 12, 10],
  [97, 17, 14, 1],
  [72, 10, 11, 7],
  [47, 7, 16, 5],
  [3, 19, 13, 8],
  [63, 16, 17, 2],
  [84, 6, 12, 5],
  [29, 9, 15, 13],
  [56, 6, 13, 5],
  [12, 7, 10, 3],
  [91, 21, 15, 11],
  [67, 8, 14, 12],
  [11, 22, 17, 5],
  [41, 9, 12, 6],
  [24, 6, 14, 2],
  [75, 20, 16, 12],
  [52, 8, 13, 3],
  [6, 7, 11, 9],
  [81, 18, 15, 7],
  [32, 24, 17, 10],
  [39, 7, 13, 11],
  [57, 26, 14, 3],
  [95, 6, 12, 4],
  [19, 8, 11, 4],
  [45, 18, 16, 3],
  [70, 6, 12, 3],
  [27, 8, 15, 6],
  [49, 22, 13, 10],
  [89, 8, 14, 1],
  [65, 10, 12, 8],
  [1, 7, 13, 5],
  [36, 6, 10, 1],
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
