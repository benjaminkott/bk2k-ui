import { describe, expect, it } from "vitest";
import { MAX_DEPTH, nodeAt, parseJson, pathOf, previewOf, toJson, toJsonHtml, toValue } from "./json.js";

const VALID = [
  '{"a":1,"b":[true,false,null],"c":{"d":"e"}}', "[]", "{}", " [ 1 , 2 ] ", '"text"', "0", "-0", "-1.5e+10", "1E3", "0.5", "null",
  '"\\u00e9\\n\\t\\"\\\\\\/"', '{"":1}', '{"2":1,"1":2}', '" "', '[[[[]]]]', "\n\t{\r\n}",
];
const INVALID = [
  "", " ", "{", "[", "[1,]", '{"a":1,}', "{a:1}", "{'a':1}", "01", "1.", ".5", "+1", "1e", "-", "NaN", "undefined", "tru", "nullx", '"\\x"', '"\\u12"',
  '"a\nb"', '"open', '"open\\', "[1 2]", '{"a" 1}', '{"a"}', "1 2", "[]]", " 1", "{,}", "[,1]",
];

describe("the JSON parser", () => {
  it("accepts the documents that JSON.parse accepts, with the same data", () => {
    for (const text of VALID) expect(toValue(parseJson(text)), text).toEqual(JSON.parse(text));
  });

  it("rejects the texts that JSON.parse rejects", () => {
    for (const text of INVALID) {
      expect(() => JSON.parse(text), text).toThrow();
      expect(() => parseJson(text), text).toThrow(SyntaxError);
    }
  });

  it("rejects a document that is too deep, and does not overflow the stack", () => {
    const nested = (n: number) => "[".repeat(n) + "]".repeat(n);
    expect(() => parseJson(nested(MAX_DEPTH))).not.toThrow();
    expect(() => parseJson(nested(100000))).toThrow(SyntaxError);
  });

  it("keeps the notation of numbers, the order of keys and keys that repeat", () => {
    const text = '{"b":1.0,"2":1e3,"1":12345678901234567890,"b":2}';
    expect(toJson(parseJson(text), 0)).toBe(text);
  });

  it("formats as JSON.stringify does", () => {
    for (const text of VALID.filter((t) => !/-0|E3|e\+|"2":/.test(t))) expect(toJson(parseJson(text))).toBe(JSON.stringify(JSON.parse(text), null, 2));
  });

  it("escapes the markup in the highlighted text", () => {
    const html = toJsonHtml(parseJson('{"<img src=x onerror=alert(1)>":"</span><script>"}'));
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect([...doc.body.querySelectorAll("*")].every((el) => el.localName === "span")).toBe(true);
    expect(doc.body.textContent).toBe('{\n  "<img src=x onerror=alert(1)>": "</span><script>"\n}');
  });
});

describe("JSON pointers", () => {
  const root = parseJson('{"a/b":{"m~n":[10,{"":"x"}]},"dup":1,"dup":2}');

  it("writes and reads the path of every node", () => {
    const node = root.children[0].children[0].children[1].children[0];
    expect(pathOf(node)).toBe("/a~1b/m~0n/1/");
    expect(nodeAt(root, "/a~1b/m~0n/1/")).toBe(node);
    expect(pathOf(root)).toBe("");
    expect(nodeAt(root, "")).toBe(root);
  });

  it("finds the last one of keys that repeat, and nothing for a wrong path", () => {
    expect(nodeAt(root, "/dup")!.text).toBe("2");
    for (const path of ["dup", "/none", "/a~1b/m~0n/01", "/a~1b/m~0n/2", "/a~1b/m~0n/-", "/dup/length"]) expect(nodeAt(root, path), path).toBeUndefined();
  });
});

it("shows a value in one short line", () => {
  const preview = (text: string) => previewOf(parseJson(text));
  expect(preview('{"id":7,"name":"Invoice","tags":["a"],"meta":{},"more":1}')).toBe('{ id: 7, name: "Invoice", tags: […], meta: {}, … }');
  expect(preview('[1.0,"line\\nbreak"]')).toBe('[1.0, "line\\nbreak"]');
  expect(preview(JSON.stringify("x".repeat(300)))).toBe(`"${"x".repeat(200)}…"`);
  // The cut does not leave half an emoji.
  expect(preview(JSON.stringify(`${"x".repeat(199)}😀y`))).toBe(`"${"x".repeat(199)}…"`);
});
