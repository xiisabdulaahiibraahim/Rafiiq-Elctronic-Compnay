import Pair from './Pair.jsx';

/** Clearly labelled stand-in until a real picture is uploaded. */
export default function Placeholder({ label }) {
  return (
    <div className="relative size-full overflow-hidden bg-pink/45">
      <Pair colors={['#FDEAF0', '#F9C9D7']} className="absolute inset-x-0 top-[30%] mx-auto h-full" />
      <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-maroon">{label}</span>
    </div>
  );
}
