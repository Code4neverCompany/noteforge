export interface ParsedLink {
  text: string;
  noteTitle: string;
  startIndex: number;
  endIndex: number;
}

export class LinkParser {
  private static readonly LINK_REGEX = /\[\[([^\]]+)\]\]/g;

  static extractLinks(content: string): string[] {
    const links: string[] = [];
    const matches = content.matchAll(this.LINK_REGEX);

    for (const match of matches) {
      if (match[1]) {
        links.push(match[1].trim());
      }
    }

    return [...new Set(links)];
  }

  static parseLinks(content: string): ParsedLink[] {
    const links: ParsedLink[] = [];
    const matches = content.matchAll(this.LINK_REGEX);

    for (const match of matches) {
      if (match[1] && match.index !== undefined) {
        links.push({
          text: match[0],
          noteTitle: match[1].trim(),
          startIndex: match.index,
          endIndex: match.index + match[0].length,
        });
      }
    }

    return links;
  }
}
