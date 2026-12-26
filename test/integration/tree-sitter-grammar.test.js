const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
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
    await runGrammarTests(path.join(__dirname, "../../spec/fixtures", "sample.jsonnet"), /\/\//);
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
    assert.ok(scopes(0, "key").includes(definition));
    assert.ok(!scopes(0, "name").includes(definition));
    assert.ok(scopes(1, "render").includes("entity.name.function.jsonnet"));
    assert.ok(scopes(1, "value").includes("variable.parameter.jsonnet"));
    assert.ok(!scopes(1, "other").includes(definition));
    assert.ok(scopes(2, "key").includes("variable.other.jsonnet"));
    assert.ok(!scopes(2, "key").includes(member));
    assert.ok(!scopes(2, "key").includes("variable.parameter.jsonnet"));
    assert.ok(scopes(2, "static").includes(member));
    assert.ok(scopes(2, "quoted").includes(member));
  });

  it("keeps independent parses isolated after an unfinished string", async () => {
    const grammar = lumine.grammars.grammarForScopeName("source.jsonnet");
    const language = await grammar.getLanguage();
    const first = grammar.createParser(language);
    const second = grammar.createParser(language);
    const block = "|||-\n  text\n|||\n";

    try {
      const unfinished = await first.parse('"still typing');
      assert.equal(unfinished.rootNode.hasError, true);
      const valid = await second.parse(block);
      assert.equal(valid.rootNode.hasError, false);
      assert.equal(valid.rootNode.firstNamedChild?.firstNamedChild?.text, "|||-");
    } finally {
      first.close();
      second.close();
    }
  });
});
