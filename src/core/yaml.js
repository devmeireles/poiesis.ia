function quote(value) {
  if (value === "") return '""';
  if (/^[A-Za-z0-9_-]+$/.test(value)) return value;
  return JSON.stringify(value);
}

export function toYaml(value, indent = 0) {
  const pad = " ".repeat(indent);

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item && typeof item === "object") {
          return `${pad}-\n${toYaml(item, indent + 2)}`;
        }
        return `${pad}- ${formatScalar(item)}`;
      })
      .join("\n");
  }

  if (value && typeof value === "object") {
    return Object.entries(value)
      .filter(([, entryValue]) => entryValue !== undefined)
      .map(([key, entryValue]) => {
        if (entryValue && typeof entryValue === "object" && !Array.isArray(entryValue)) {
          return `${pad}${key}:\n${toYaml(entryValue, indent + 2)}`;
        }
        if (Array.isArray(entryValue)) {
          return `${pad}${key}:\n${toYaml(entryValue, indent + 2)}`;
        }
        return `${pad}${key}: ${formatScalar(entryValue)}`;
      })
      .join("\n");
  }

  return `${pad}${formatScalar(value)}`;
}

export function fromYaml(source) {
  const lines = String(source)
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((raw, index) => ({
      index,
      indent: raw.match(/^ */)?.[0].length ?? 0,
      text: raw.trim()
    }))
    .filter((line) => line.text && !line.text.startsWith("#"));

  if (lines.length === 0) return {};

  const [value, nextIndex] = parseBlock(lines, 0, lines[0].indent);
  if (nextIndex < lines.length) {
    throw new Error(`Unexpected YAML content on line ${lines[nextIndex].index + 1}.`);
  }
  return value;
}

function formatScalar(value) {
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  if (value === null) return "null";
  return quote(String(value));
}

function parseBlock(lines, startIndex, indent) {
  const line = lines[startIndex];
  if (!line || line.indent < indent) return [null, startIndex];
  if (line.text.startsWith("-")) {
    return parseSequence(lines, startIndex, indent);
  }
  return parseMapping(lines, startIndex, indent);
}

function parseMapping(lines, startIndex, indent) {
  const value = {};
  let index = startIndex;

  while (index < lines.length) {
    const line = lines[index];
    if (line.indent < indent) break;
    if (line.indent > indent) {
      throw new Error(`Unexpected indentation on line ${line.index + 1}.`);
    }
    if (line.text.startsWith("-")) break;

    const [key, rawValue] = splitKeyValue(line);
    index += 1;

    if (rawValue === "") {
      if (!lines[index] || lines[index].indent <= indent) {
        value[key] = null;
        continue;
      }
      const [child, nextIndex] = parseBlock(lines, index, lines[index].indent);
      value[key] = child;
      index = nextIndex;
      continue;
    }

    value[key] = parseScalar(rawValue);
  }

  return [value, index];
}

function parseSequence(lines, startIndex, indent) {
  const value = [];
  let index = startIndex;

  while (index < lines.length) {
    const line = lines[index];
    if (line.indent < indent) break;
    if (line.indent > indent) {
      throw new Error(`Unexpected indentation on line ${line.index + 1}.`);
    }
    if (!line.text.startsWith("-")) break;

    const itemText = line.text.slice(1).trim();
    index += 1;

    if (itemText === "") {
      if (!lines[index] || lines[index].indent <= indent) {
        value.push(null);
        continue;
      }
      const [child, nextIndex] = parseBlock(lines, index, lines[index].indent);
      value.push(child);
      index = nextIndex;
      continue;
    }

    if (looksLikeKeyValue(itemText)) {
      const item = {};
      const [key, rawValue] = splitInlineKeyValue(itemText, line.index);
      if (rawValue === "") {
        if (!lines[index] || lines[index].indent <= indent) {
          item[key] = null;
        } else {
          const [child, nextIndex] = parseBlock(lines, index, lines[index].indent);
          item[key] = child;
          index = nextIndex;
        }
      } else {
        item[key] = parseScalar(rawValue);
      }

      if (lines[index] && lines[index].indent > indent) {
        const [rest, nextIndex] = parseBlock(lines, index, lines[index].indent);
        if (rest && typeof rest === "object" && !Array.isArray(rest)) {
          Object.assign(item, rest);
          index = nextIndex;
        }
      }

      value.push(item);
      continue;
    }

    value.push(parseScalar(itemText));
  }

  return [value, index];
}

function splitKeyValue(line) {
  return splitInlineKeyValue(line.text, line.index);
}

function splitInlineKeyValue(text, lineIndex) {
  const separatorIndex = text.indexOf(":");
  if (separatorIndex <= 0) {
    throw new Error(`Expected YAML key/value pair on line ${lineIndex + 1}.`);
  }
  const key = text.slice(0, separatorIndex).trim();
  const value = text.slice(separatorIndex + 1).trim();
  if (!key) {
    throw new Error(`Expected YAML key on line ${lineIndex + 1}.`);
  }
  return [key, value];
}

function looksLikeKeyValue(text) {
  const separatorIndex = text.indexOf(":");
  if (separatorIndex <= 0) return false;
  return /^[A-Za-z0-9_-]+$/.test(text.slice(0, separatorIndex).trim());
}

function parseScalar(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  if (value === "[]") return [];
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  return value;
}
