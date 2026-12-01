(id) @variable.other.jsonnet
((comment) @comment.line.jsonnet
  (#match? @comment.line.jsonnet "^(#|//)")
  (#set! adjust.endBeforeFirstMatchOf "\\r?$"))
((comment) @comment.block.jsonnet
  (#match? @comment.block.jsonnet "^/\\*"))

; Literals
(null) @constant.language.jsonnet
(string) @string.quoted.double.jsonnet
(number) @constant.numeric.jsonnet
[
  (true)
  (false)
] @constant.language.boolean.jsonnet

; Keywords
"for" @keyword.control.loop.jsonnet
"in" @keyword.operator.word.jsonnet
"function" @storage.type.function.jsonnet
[
  "if"
  "then"
  "else"
] @keyword.control.conditional.jsonnet
[
  (local)
  (tailstrict)
] @keyword.control.jsonnet
[
  "assert"
  "error"
] @keyword.control.exception.jsonnet

[
  (dollar)
  (self)
  (super)
] @variable.language.jsonnet
((id) @variable.language.jsonnet
 (#eq? @variable.language.jsonnet "std"))

; Operators
[
  (multiplicative)
  (additive)
  (bitshift)
  (comparison)
  (equality)
  (bitand)
  (bitxor)
  (bitor)
  (and)
  (or)
  (unaryop)
] @keyword.operator.jsonnet

; Punctuation
"[" @punctuation.definition.array.begin.bracket.square.jsonnet
"]" @punctuation.definition.array.end.bracket.square.jsonnet
"{" @punctuation.definition.object.begin.bracket.curly.jsonnet
"}" @punctuation.definition.object.end.bracket.curly.jsonnet
"(" @punctuation.definition.arguments.begin.bracket.round.jsonnet
")" @punctuation.definition.arguments.end.bracket.round.jsonnet

"." @punctuation.separator.property.jsonnet
"," @punctuation.separator.comma.jsonnet
";" @punctuation.terminator.statement.jsonnet
":" @punctuation.separator.key-value.jsonnet

; `::` hides a field from the output, `:::` forces it visible.
[
  "::"
  ":::"
] @punctuation.separator.key-value.visibility.jsonnet

(field
  (fieldname) "+" @punctuation.separator.key-value.inheritance.jsonnet)

; Imports
[
  "import"
  "importstr"
  "importbin"
] @keyword.control.import.jsonnet

; Bracketed keys are expressions, even when they contain a single name or string.
((fieldname (id) @variable.other.member.jsonnet)
  (#is? test.typeAt "parent.firstChild id"))
((fieldname (string (string_content) @variable.other.member.jsonnet))
  (#is? test.typeAt "parent.parent.firstChild string"))

; Functions
((field function: (fieldname (id) @entity.name.function.jsonnet))
  (#is? test.typeAt "parent.firstChild id"))
((field function: (fieldname (string (string_content) @entity.name.function.jsonnet)))
  (#is? test.typeAt "parent.parent.firstChild string"))
(param
  identifier: (id) @variable.parameter.jsonnet)

(bind !function . (id) @keyword.control.directive.define.jsonnet)
(bind function: (id) @entity.name.function.jsonnet)

; Function call
(functioncall
  (fieldaccess
    last: (id) @support.other.function.jsonnet
  )?
  (fieldaccess_super
    (id) @support.other.function.jsonnet
  )?
  (id)? @support.other.function.jsonnet
  "("
  (args
    (named_argument
      (id) @variable.parameter.jsonnet
    )
  )?
  ")"
)

; ERROR
(ERROR) @invalid.illegal.jsonnet
