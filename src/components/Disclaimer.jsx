// Trademark / not-affiliated disclaimer shown in the app footer.
export default function Disclaimer({ style }) {
  return (
    <div
      style={{
        fontSize: "0.6rem",
        color: "var(--text-dimmer)",
        lineHeight: 1.6,
        textAlign: "center",
        maxWidth: 560,
        margin: "0 auto",
        ...style,
      }}
    >
      Unofficial study tool. Not affiliated with, endorsed by, or sponsored by ISC2. "ISC2" and
      "Certified in Cybersecurity" are trademarks of their respective owner. All practice questions
      are original and written for study purposes only.
    </div>
  );
}
