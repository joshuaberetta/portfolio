// The CV, laid out from src/content.yaml. Text changes belong there, not here.
#let content = yaml("/src/content.yaml")
#let cv = content.cv

#let accent = rgb("#1a5fb4")
#let muted = rgb("#555555")

#set document(title: content.header.name + " - CV", author: content.header.name)
#set page(
  paper: "a4",
  margin: (x: 2cm, top: 1.8cm, bottom: 1.8cm),
  footer: context text(size: 8pt, fill: muted)[
    #content.header.name · updated #datetime.today().display("[month repr:long] [year]")
    #h(1fr) #counter(page).display("1 / 1", both: true)
  ],
)
#set text(font: "Libertinus Serif", size: 10.5pt, lang: "en", region: "GB")
#set par(leading: 0.6em, spacing: 0.75em)
#set list(indent: 0.3em, body-indent: 0.5em, spacing: 0.55em)
#show link: set text(fill: accent)
#show heading: it => block(above: 1.5em, below: 0.8em, sticky: true, width: 100%, {
  text(size: 13pt, fill: accent, it.body)
  v(-0.65em)
  line(length: 100%, stroke: 0.6pt + accent)
})

// The site's light markdown: **bold**, *italic*, `code`, [text](url),
// "- " bullets and blank-line paragraph breaks (see src/terminal/markdown.ts).
#let inline(source) = {
  let last = 0
  for m in source.matches(regex("\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((.+?)\)")) {
    source.slice(last, m.start)
    let (bold, italic, code, label, url) = m.captures
    if bold != none { strong(bold) } else if italic != none { emph(italic) } else if code != none {
      raw(code)
    } else { link(url, label) }
    last = m.end
  }
  source.slice(last)
}

#let markdown(source) = {
  for part in source.trim().split(regex("\n\s*\n")) {
    let lines = part.split("\n").map(l => l.trim(at: end))
    let text-lines = lines.filter(l => not l.starts-with("- "))
    let bullets = lines.filter(l => l.starts-with("- "))
    if text-lines.len() > 0 {
      block(sticky: bullets.len() > 0, text-lines.map(inline).join(linebreak()))
    }
    if bullets.len() > 0 { list(..bullets.map(b => inline(b.slice(2)))) }
    v(0.25em, weak: false)
  }
}

#text(size: 22pt, weight: "bold", content.header.name)
#v(-0.9em)
#text(size: 12pt, fill: muted, content.header.subtitle)
#v(-0.3em)
#(link("mailto:" + cv.email, cv.email), ..cv.links.map(u => link(u, u.replace("https://", "")))).join([ · ])

#v(0.3em)
#inline(cv.summary.trim())

#inline(cv.languages)

#for key in cv.order {
  let section = content.sections.find(s => s.key == key)
  assert(section != none, message: "cv order: no section called '" + key + "'")
  heading(section.label)
  markdown(section.at("cv", default: section.body))
}
