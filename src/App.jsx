import { Cursor, ScrollBar, Aurora } from './components/ui'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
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
      <Aurora />
      <div className="grain" aria-hidden="true" />
      <ScrollBar />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Roadmap />
        <Latest />
        <Gallery />
        <Videos />
        <Models />
        <Revisions />
      </main>
      <Footer />
    </>
  )
}
