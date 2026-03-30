import type { Note } from '../types'

/**
 * Generate test data for performance testing
 */
export class TestDataGenerator {
  private static readonly SAMPLE_TITLES = [
    'Project Planning',
    'Meeting Notes',
    'Research Ideas',
    'Code Snippets',
    'Book Summary',
    'Daily Journal',
    'Task List',
    'Recipe Collection',
    'Travel Plans',
    'Learning Notes',
    'Architecture Design',
    'Bug Investigation',
    'Feature Specification',
    'Performance Analysis',
    'User Feedback'
  ]

  private static readonly SAMPLE_TAGS = [
    'work',
    'personal',
    'ideas',
    'technical',
    'documentation',
    'planning',
    'research',
    'urgent',
    'review',
    'archive'
  ]

  private static readonly SAMPLE_CONTENT_TEMPLATES = [
    'This is a note about {title}. It contains important information and references.',
    'Key points:\n- Point 1\n- Point 2\n- Point 3\n\nDetails: {title}',
    '# Overview\n\n{title} is an important topic.\n\n## Details\n\nMore information here.',
    'Quick note: {title}\n\nFollow-up needed.',
    'Meeting about {title}\n\nAttendees:\n- Person 1\n- Person 2\n\nAction items:\n- Task 1\n- Task 2'
  ]

  /**
   * Generate a single random note
   */
  static generateNote(index: number): Note {
    const title = `${this.getRandomItem(this.SAMPLE_TITLES)} ${index}`
    const content = this.getRandomItem(this.SAMPLE_CONTENT_TEMPLATES).replace('{title}', title)
    const numTags = Math.floor(Math.random() * 4)
    const tags = this.getRandomItems(this.SAMPLE_TAGS, numTags)

    const now = Date.now()
    const createdAt = now - Math.floor(Math.random() * 90 * 24 * 60 * 60 * 1000) // Random within last 90 days
    const updatedAt = createdAt + Math.floor(Math.random() * (now - createdAt))

    return {
      id: crypto.randomUUID(),
      title,
      content,
      tags,
      createdAt,
      updatedAt,
      linkedNotes: [],
      backlinks: [],
      pinned: Math.random() < 0.1, // 10% pinned
      customOrder: index
    }
  }

  /**
   * Generate multiple notes
   */
  static generateNotes(count: number): Note[] {
    const notes: Note[] = []
    for (let i = 1; i <= count; i++) {
      notes.push(this.generateNote(i))
    }
    return notes
  }

  /**
   * Generate notes with realistic content (longer text)
   */
  static generateRealisticNotes(count: number): Note[] {
    const notes: Note[] = []

    for (let i = 1; i <= count; i++) {
      const paragraphCount = Math.floor(Math.random() * 5) + 1
      const paragraphs: string[] = []

      for (let p = 0; p < paragraphCount; p++) {
        const sentenceCount = Math.floor(Math.random() * 5) + 2
        const sentences: string[] = []
        for (let s = 0; s < sentenceCount; s++) {
          sentences.push(this.generateRandomSentence())
        }
        paragraphs.push(sentences.join(' '))
      }

      const content = paragraphs.join('\n\n')
      const title = `${this.getRandomItem(this.SAMPLE_TITLES)} ${i}`
      const numTags = Math.floor(Math.random() * 4)
      const tags = this.getRandomItems(this.SAMPLE_TAGS, numTags)

      const now = Date.now()
      const createdAt = now - Math.floor(Math.random() * 90 * 24 * 60 * 60 * 1000)
      const updatedAt = createdAt + Math.floor(Math.random() * (now - createdAt))

      notes.push({
        id: crypto.randomUUID(),
        title,
        content,
        tags,
        createdAt,
        updatedAt,
        linkedNotes: [],
        backlinks: [],
        pinned: Math.random() < 0.1,
        customOrder: i
      })
    }

    return notes
  }

  /**
   * Get random item from array
   */
  private static getRandomItem<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)]
  }

  /**
   * Get random items from array
   */
  private static getRandomItems<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }

  /**
   * Generate a random sentence
   */
  private static generateRandomSentence(): string {
    const subjects = ['The project', 'This feature', 'The team', 'Our analysis', 'The implementation']
    const verbs = ['requires', 'demonstrates', 'highlights', 'shows', 'reveals']
    const objects = ['careful consideration', 'significant improvement', 'clear benefits', 'important insights', 'valuable data']

    return `${this.getRandomItem(subjects)} ${this.getRandomItem(verbs)} ${this.getRandomItem(objects)}.`
  }

  /**
   * Add links between notes (simulate note relationships)
   */
  static addRandomLinks(notes: Note[], linkProbability: number = 0.1): Note[] {
    const notesByTitle = new Map(notes.map(n => [n.title, n]))

    notes.forEach(note => {
      const linkedTitles: string[] = []

      // Add random links
      notes.forEach(otherNote => {
        if (otherNote.id !== note.id && Math.random() < linkProbability) {
          linkedTitles.push(otherNote.title)
        }
      })

      // Add links to content
      if (linkedTitles.length > 0) {
        const linkText = linkedTitles.map(title => `[[${title}]]`).join(', ')
        note.content += `\n\nRelated: ${linkText}`
      }
    })

    return notes
  }
}

// Make it accessible globally for testing in browser console
if (typeof window !== 'undefined') {
  (window as { TestDataGenerator?: typeof TestDataGenerator }).TestDataGenerator = TestDataGenerator
}
