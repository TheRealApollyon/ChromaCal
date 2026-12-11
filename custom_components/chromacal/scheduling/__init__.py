"""ChromaCal's scheduling brain — pure Python, no Home Assistant imports.

Ported from ChromaCal v1, which was a single HTML file running in the
browser; v1 function names are mentioned where they help explain behaviour.
Every function here takes explicit parameters and returns an explicit value,
with no module-level mutable state equivalent to v1's global config object.
v1 broke twice from a block-scoped variable being read from a sibling scope
after it closed; explicit parameters and return values avoid that category
of bug.
"""
