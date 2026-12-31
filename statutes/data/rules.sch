<?xml version="1.0" encoding="UTF-8"?>
<!--
  Bharat Niti Lipi 1.0: profile rules for a single document.

  Run:  xmllint -noout -schematron bnl/rules.sch file.xml

  Akoma Ntoso says what a legal document may contain; these rules say what an
  Indian one must. Messages start "BNL-n" so they can be cited. Rules that need
  more than one document (a rule whose parent provision is repealed, a State
  amendment without the President's assent) live in the cross-document checks,
  which also list every link marked inferred or contested for review.
-->
<schema xmlns="http://www.ascc.net/xml/schematron">
  <ns prefix="a" uri="http://docs.oasis-open.org/legaldocml/ns/akn/3.0"/>
  <ns prefix="bnl" uri="urn:bnl:1.0"/>

  <pattern name="Time">
    <rule context="a:section | a:rule">
      <assert test="ancestor-or-self::*[@period] or .//*[@period] or ancestor-or-self::*[@bnl:commenced='no']">BNL-1 Every section and rule has a commencement date (a period on it, above it, or on each of its parts), or is marked as never brought into force (bnl:commenced="no").</assert>
    </rule>
  </pattern>

  <pattern name="Delegated legislation">
    <rule context="a:act">
      <assert test="not(a:meta/a:identification/a:FRBRWork/a:FRBRsubtype) or .//a:legalSystemMod[@type='legislativeDelegation'][@bnl:basis='stated']">BNL-2 Subordinate legislation states the power it is made under (a legislativeDelegation with basis "stated").</assert>
    </rule>
    <rule context="a:legalSystemMod">
      <assert test="not(@type='legislativeDelegation') or @bnl:basis">BNL-3 Every delegation link says how it is known (bnl:basis).</assert>
    </rule>
  </pattern>

  <pattern name="Courts">
    <rule context="a:forceMod | a:efficacyMod | a:meaningMod">
      <assert test="not(@type='unconstitutionality' or @type='inapplication' or (self::a:meaningMod and not(starts-with(a:source/@href, '#gc_')) and not(ancestor::a:doc[@name='circular']))) or //a:references/a:jurisprudence/@eId = substring-after(a:source/@href, '#')">BNL-5 A court's effect on a provision cites the judgment or order.</assert>
      <assert test="not(@type='unconstitutionality' or @type='inapplication' or (self::a:meaningMod and not(starts-with(a:source/@href, '#gc_')) and not(ancestor::a:doc[@name='circular']))) or not(starts-with(a:destination/@href, '#')) or //@eId = substring-after(a:destination/@href, '#')">BNL-6 A provision struck down, stayed or read down stays in the text; only its status changes.</assert>
      <assert test="not(@type='inapplication') or a:efficacy/@period">BNL-7 A stay records when it began (and ends when vacated or decided).</assert>
    </rule>
  </pattern>

  <pattern name="Circulars">
    <rule context="a:doc">
      <assert test="not(@name='circular') or a:meta/a:proprietary/bnl:binding[@ground]">BNL-15 A circular encoded in BNL says why it binds (bnl:binding with a ground: time, fees or relaxation).</assert>
    </rule>
    <rule context="a:activeModifications/*">
      <assert test="not(ancestor::a:doc[@name='circular']) or a:efficacy/@period or a:application/@period or a:force/@period">BNL-16 A circular's effect on the law says for what period it holds.</assert>
      <assert test="not(ancestor::a:doc[@name='circular']) or self::a:textualMod or @bnl:basis='inferred' or ancestor::a:doc[@name='circular']/a:meta/a:proprietary/bnl:binding[@power]">BNL-17 An effect on the law marked stated rests on a power the circular names; without one it is inferred.</assert>
    </rule>
  </pattern>

  <pattern name="References">
    <rule context="a:ref">
      <assert test="not(starts-with(@href, '#')) or //@eId = substring-after(@href, '#')">BNL-8 Every reference inside a document lands on a provision that exists.</assert>
    </rule>
  </pattern>

  <pattern name="Succession">
    <rule context="a:forceMod">
      <assert test="not(@type='reEnactment' or @bnl:fidelity) or (@bnl:fidelity and @bnl:basis)">BNL-9 A successor link says how closely the new provision follows the old (bnl:fidelity) and how that is known (bnl:basis).</assert>
      <assert test="not(@bnl:fidelity='dropped') or @type='endOfEnactment'">BNL-10 A provision with no successor is ended (endOfEnactment), not re-enacted.</assert>
    </rule>
  </pattern>

  <pattern name="Class of person">
    <rule context="*">
      <assert test="not(@bnl:class) or ancestor::a:analysis">BNL-11 bnl:class is set on a modification (in the analysis), never on the text: the words stay the same for everyone; what changes is whom they reach.</assert>
      <assert test="not(@bnl:class) or //a:references/a:TLCConcept/@eId = substring-after(substring-before(concat(normalize-space(@bnl:class), ' '), ' '), '#')">BNL-12 Every class named in bnl:class is declared in the references (a TLCConcept), with the provision that defines it. (Checked here for the first class named; the build checks every one.)</assert>
    </rule>
  </pattern>

  <pattern name="Versions">
    <rule context="*">
      <assert test="not(@wId) or @period or @bnl:commenced='no' or not(ancestor::a:act[@contains='multipleVersions'])">BNL-13 In a document that holds every version, each version of a provision carries the period it was in force, or is marked as never in force (bnl:commenced="no": replaced or omitted before it commenced).</assert>
    </rule>
    <rule context="a:old">
      <assert test="not(@href) or //@eId = substring-after(@href, '#')">BNL-14 A change points at the version it replaced, and that version is kept in the document.</assert>
    </rule>
  </pattern>

  <pattern name="Territory">
    <rule context="*">
      <assert test="not(@bnl:extent) or @bnl:extent='IN' or not(ancestor::a:analysis) or //a:references/*[starts-with(@href, '/akn/in-') or self::a:jurisprudence]/@eId = substring-after(a:source/@href, '#')">BNL-4 A change limited to part of India comes from a State instrument or a court.</assert>
    </rule>
  </pattern>
</schema>
