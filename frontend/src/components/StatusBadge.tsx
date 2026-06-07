interface Props {
  stale: boolean;
}

export default function StatusBadge({
  stale,
}: Props) {
  return (
    <div>
      Status:
      {stale
        ? " Disconnected"
        : " Connected"}
    </div>
  );
}