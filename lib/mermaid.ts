import mermaid from 'mermaid'

let configured = false

function configure() {
  if (configured) return
  mermaid.initialize({
    theme: 'base',
    themeVariables: {
      darkMode: true,
      background: '#050505',
      primaryColor: '#082b0b',
      primaryTextColor: '#ededed',
      primaryBorderColor: '#2e4c31',
      secondaryColor: '#1c1c1c',
      tertiaryColor: '#050505',
      lineColor: '#9a9a9a',
      textColor: '#c9c9c9',
      edgeLabelBackground: '#050505',
      pie1: '#0eff00',
      pie2: '#9bf00b',
      pie3: '#b8b8b8',
      pie4: '#5fbf63',
      pie5: '#7d7d7d',
      pie6: '#d6ff8a',
      pieOpacity: '1',
      pieStrokeColor: '#080808',
      pieOuterStrokeColor: '#2c2c2c',
      pieTitleTextColor: '#ededed',
      pieSectionTextColor: '#080808',
      pieLegendTextColor: '#c9c9c9',
      xyChart: {
        backgroundColor: '#050505',
        titleColor: '#ededed',
        xAxisLabelColor: '#b8b8b8',
        xAxisTitleColor: '#b8b8b8',
        xAxisTickColor: '#4a4a4a',
        xAxisLineColor: '#4a4a4a',
        yAxisLabelColor: '#b8b8b8',
        yAxisTitleColor: '#b8b8b8',
        yAxisTickColor: '#4a4a4a',
        yAxisLineColor: '#4a4a4a',
        plotColorPalette: '#0eff00, #9bf00b, #b8b8b8, #5fbf63, #7d7d7d',
      },
    },
  })
  configured = true
}

export async function renderMermaid(id: string, source: string): Promise<string | null> {
  configure()
  try {
    const { svg } = await mermaid.render(`mermaid-${id}`, source)
    return svg
  } catch {
    return null
  }
}
