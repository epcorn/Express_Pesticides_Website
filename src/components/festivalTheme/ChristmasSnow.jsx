'use client';

import Snowfall from "react-snowfall";

export default function ChristmasSnow() {

  return (
    <div className="bg-black/15" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 999 }}>

      <Snowfall
        color="#fff"
        snowflakeCount={65}
        radius={[1.5, 4]}
        speed={[0.5, 1.8]}
      />
    </div>
  );
}
