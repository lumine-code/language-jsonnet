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
