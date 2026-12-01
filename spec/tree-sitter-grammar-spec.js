const path = require("path");

// Asserts the scopes the grammar actually produces, using the fixture beside
// this file. `runGrammarTests` reads `<- scope` and `^ scope` assertions out of
// the fixture's own comments, so the fixture is the readable spec.
//
// A fixture whose assertions never run still reports green, so break one
// expected scope and confirm this fails before trusting it.

describe("Jsonnet Tree-sitter grammar", () => {
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-jsonnet");
  });

  it("tokenizes the fixture", async () => {
    await runGrammarTests(path.join(__dirname, "fixtures", "sample.jsonnet"), /\/\//);
  });

  it("distinguishes identifier references from definitions and literal field names", async () => {
    const lines = [
      "local key = name;",
      "local render(value) = other;",
      "{ [key]: value, static: other, 'quoted': other }",
    ];
    const editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.jsonnet"));
    editor.setText(lines.join("\n"));
    await editor.whenGrammarSettled();

    const scopes = (row, text) =>
      editor.scopeDescriptorForBufferPosition([row, lines[row].indexOf(text)]).getScopesArray();
    const definition = "keyword.control.directive.define.jsonnet";
    const member = "variable.other.member.jsonnet";
    expect(scopes(0, "key")).toContain(definition);
    expect(scopes(0, "name")).not.toContain(definition);
    expect(scopes(1, "render")).toContain("entity.name.function.jsonnet");
    expect(scopes(1, "value")).toContain("variable.parameter.jsonnet");
    expect(scopes(1, "other")).not.toContain(definition);
    expect(scopes(2, "key")).toContain("variable.other.jsonnet");
    expect(scopes(2, "key")).not.toContain(member);
    expect(scopes(2, "key")).not.toContain("variable.parameter.jsonnet");
    expect(scopes(2, "static")).toContain(member);
    expect(scopes(2, "quoted")).toContain(member);
  });

  it("keeps independent parses isolated after an unfinished string", async () => {
    const grammar = lumine.grammars.grammarForScopeName("source.jsonnet");
    const language = await grammar.getLanguage();
    const first = grammar.createParser(language);
    const second = grammar.createParser(language);
    const block = "|||-\n  text\n|||\n";

    try {
      const unfinished = await first.parse('"still typing');
      expect(unfinished.rootNode.hasError).toBe(true);
      const valid = await second.parse(block);
      expect(valid.rootNode.hasError).toBe(false);
      expect(valid.rootNode.firstNamedChild?.firstNamedChild?.text).toBe("|||-");
    } finally {
      first.close();
      second.close();
    }
  });
});
