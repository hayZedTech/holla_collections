import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #061E4A 0%, #0B3B8C 52%, #1D63DC 100%)",
          borderRadius: "40px",
        }}
      >
        <svg
          width="124"
          height="124"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M22 24V20.5C22 14.98 26.48 10.5 32 10.5C37.52 10.5 42 14.98 42 20.5V24"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M14.2 25.4C14.52 22.9 16.65 21 19.17 21H44.83C47.35 21 49.48 22.9 49.8 25.4L52.4 47.4C52.77 50.56 50.3 53.3 47.12 53.3H16.88C13.7 53.3 11.23 50.56 11.6 47.4L14.2 25.4Z"
            fill="rgba(255,255,255,0.2)"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 38.5C26.4 43.8 36.8 42.8 43.8 33.8"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
