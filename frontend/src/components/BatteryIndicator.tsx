interface Props {
  battery: number;
}

export default function BatteryIndicator({
  battery,
}: Props) {
  return (
    <div>
      Battery: {battery}%
    </div>
  );
}