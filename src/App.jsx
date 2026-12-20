import { Cursor, ScrollBar, Aurora } from './components/ui'
import { Preloader, ClickSpark, VelocityMarquee } from './components/bits'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Spotlight from './sections/Spotlight'
import Roadmap from './sections/Roadmap'
import Latest from './sections/Latest'
import Gallery from './sections/Gallery'
import Videos from './sections/Videos'
import Models from './sections/Models'
import Revisions from './sections/Revisions'
import Footer from './sections/Footer'

export default function App() {
  return (
    <>
      <Preloader />
      <ClickSpark />
      <Aurora />
      <div className="grain" aria-hidden="true" />
      <ScrollBar />
      <Cursor />
      <Nav />
      <main>
        <Spotlight />
        <Hero />
        <VelocityMarquee text="Innova · AHR Expo 2027 · Wall Video" />
        <Roadmap />
        <Latest />
        <Gallery />
        <Videos />
        <Models />
        <VelocityMarquee text="Casoni Tower · Sixth Avenue · New York" base={30} />
        <Revisions />
      </main>
      <Footer />
    </>
  )
}
