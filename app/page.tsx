export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <p className="font-accent text-xs tracking-[0.3em] uppercase text-svs-white/40 mb-4">
        SVS — Fun Stuff
      </p>
      <h1 className="font-display text-5xl md:text-7xl font-light text-svs-white mb-6">
        SVS Radio
      </h1>
      <p className="font-body text-sm text-svs-white/50 max-w-sm leading-relaxed mb-12">
        Generative ambient music synthesized entirely in the browser.
        No audio files. Pure Web Audio API — rain, drone pads, and a
        pentatonic piano that improvises forever.
      </p>
      <p className="font-accent text-xs tracking-widest uppercase text-svs-white/30">
        Click the SVS button in the bottom right to start
      </p>
    </main>
  )
}
