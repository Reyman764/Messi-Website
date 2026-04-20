function List() {
  const features = [
    {
      id: 1,
      title: 'Dribbling & close control',
      detail: 'Elite balance and touch in tight spaces—one of his most iconic strengths.',
      icon: '⚡',
    },
    {
      id: 2,
      title: 'Playmaking & vision',
      detail: 'Creates chances with through-balls, quick combinations, and smart movement.',
      icon: '🎯',
    },
    {
      id: 3,
      title: 'Finishing',
      detail: 'Clinical in front of goal with composure, placement, and quick decision-making.',
      icon: '📱',
    },
    {
      id: 4,
      title: 'Big-game moments',
      detail: 'Known for delivering in finals and high-pressure matches.',
      icon: '✨',
    },
    {
      id: 5,
      title: 'Trophies & awards',
      detail: 'Club and international trophies, plus a record eight Ballon d’Or awards.',
      icon: '✉️',
    },
    {
      id: 6,
      title: 'Argentina legacy',
      detail: 'A defining chapter capped by Copa América and the 2022 World Cup.',
      icon: '🚀',
    },
  ]

  return (
    <div className="feature-list">
      {features.map((feature) => (
        <article key={feature.id} className="feature-card">
          <span className="feature-icon" aria-hidden="true">{feature.icon}</span>
          <h3>{feature.title}</h3>
          <p>{feature.detail}</p>
        </article>
      ))}
    </div>
  )
}

export default List