/*! updates-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e6;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e6 = void 0 !== s5 && 1 === s5.length;
      e6 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e6) => {
  const o6 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o7) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s5.appendChild(o7);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e6 = "";
  for (const s5 of t7.cssRules) e6 += s5.cssText;
  return r(e6);
})(t6) : t6;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i7.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e6, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i7, e6);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e6) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e6)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i7, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e6], s5._$AI(h4), e6++;
    e6 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i7, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e6) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e7[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i7, s5, e6, h4) {
    super(t6, i7, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i7, s5) => {
  const e6 = s5?.renderBefore ?? i7;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e6, o6) => "object" == typeof o6 ? r4(t6, e6, o6) : ((t7, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t6, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e6) => ({ _$litDirective$: t6, values: e6 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e6, i7) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t6, e6) {
    return this.update(t6, e6);
  }
  update(t6, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e6) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e6) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e6 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e6._$AB.nextSibling, n6 = e6._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e6._$AQ?.(o6), e6._$AM = o6, void 0 !== e6._$AP && (t7 = o6._$AU) !== n6._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e6._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
};

// node_modules/lit-html/directives/repeat.js
var u4 = (e6, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e6[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e6) {
    if (super(e6), e6.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e6, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e6) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
  }
  render(e6, s5, t6) {
    return this.dt(e6, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e6 = y3.get(a3[k2]), t7 = void 0 !== e6 ? d3[e6] : null;
      if (null === t7) {
        const e7 = v2(s5, d3[x2]);
        u3(e7, p4[k2]), v3[k2] = e7;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e6] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e6 = v2(s5, v3[w2 + 1]);
      u3(e6, p4[k2]), v3[k2++] = e6;
    }
    for (; x2 <= j2; ) {
      const e6 = d3[x2++];
      null !== e6 && h3(e6);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// src/const.ts
var CARD_VERSION = "2.0.0";
var FEATURE_INSTALL = 1;
var BUNCH_MIN = 3;
var DONE_KEEP = 5 * 6e4;
var VERSION_WAIT = 3 * 6e4;

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Updates card",
    description: "Update entities in a list and in groups, such as by integration or area",
    title: "Updates",
    invalid_configuration: "Invalid configuration",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1.",
    invalid_when_quiet: "Invalid when_quiet. It must be groups, tiles or line.",
    invalid_layout: "Invalid layout. It must be full or line.",
    invalid_read_only: "Invalid read_only. It must be true or false.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    add_entities: "Add the entities in the card's settings",
    no_entities: "Update entities not found",
    all_current: "All up to date",
    current_unreachable: "Up to date \xB7 {n} unreachable",
    pending_count: "{n} waiting for an update",
    attention_count: "{n} needing attention",
    all_updated: "All updated",
    current_count: "{n} up to date",
    unreachable_count: "{n} unreachable",
    missing_count: "{n} not found",
    reported: "reported {time}",
    show: "Show",
    hide: "Hide",
    install: "Update {name}",
    update_all: "Update all",
    update_all_running: "Updating all",
    clear: "Clear",
    refresh: "Check for updates",
    refreshing: "Checking for updates",
    stop: "Stop",
    stop_confirm: "Stop updating? The update running now may still finish.",
    updating: "Updating {name}",
    progress: "{at}/{n}",
    failed: "{name} wasn't updated",
    not_installed: "The update ended, but the version is still {version}"
  },
  tile: {
    devices: "Devices",
    groups: "Groups",
    unreachable: "Unreachable"
  },
  status: {
    running: "Updating",
    done: "Updated",
    failed: "Failed",
    unreachable: "Unreachable"
  },
  line: {
    pending: "{n} waiting",
    devices_one: "{n} device",
    devices_other: "{n} devices"
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full shows everything. Line is a single row with the card's status and its button.",
    layout_full: "Full",
    layout_line: "Line",
    read_only: "Read only",
    read_only_helper: "The card gets no buttons. Meant for a static dashboard, such as a kiosk screen without touch.",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. In place of a hidden title, the status of the updates is shown.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    kind_filter: "Automatic",
    kind_filter_helper: "Updates by integration and area. New entities appear on the card by themselves.",
    kind_list: "Chosen entities",
    kind_list_helper: "Only the entities you add, count and problem sensors too",
    groups: "Groups",
    groups_none: "No groups, so every update entity is shown",
    group_add: "Add group",
    group_cancel: "Cancel",
    group_unnamed: "Group {number}",
    group_name: "Name",
    group_name_helper: "Shown above the group. Leave empty for a group without a heading.",
    summary_all: "Every update entity",
    summary_areas_one: "{count} area",
    summary_areas_other: "{count} areas",
    summary_exclude_areas_one: "{count} area left out",
    summary_exclude_areas_other: "{count} areas left out",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove",
    integration: "Integration",
    integration_helper: "Only update entities of this integration",
    areas: "Areas",
    areas_helper: "Only update entities in these areas, by the entity's own area or its device's",
    exclude_areas: "Excluded areas",
    exclude_areas_helper: "No update entities from these areas",
    exclude: "Excluded entities",
    exclude_helper: "Update entities never shown here",
    entities: "Entities",
    entities_none: "No entities",
    entities_one: "{count} entity",
    entities_other: "{count} entities",
    entity_add: "Add entity",
    entity_new: "New entity",
    entity: "Entity",
    entity_helper: "An update entity, a sensor that counts waiting updates, or a problem sensor, shown only while on",
    entity_name: "Name",
    entity_name_helper: "Shown instead of the name the card gives the row",
    list_attribute: "List attribute",
    list_attribute_helper: "The attribute that lists what waits, shown when the row is opened",
    reason_attribute: "Reason attribute",
    reason_attribute_helper: "The attribute that tells what the problem is",
    age_attribute: "Age attribute",
    age_attribute_helper: "The attribute that tells how many days the oldest update has waited",
    age_days: "Too old after days",
    age_days_helper: "From this many days on, the row's value is shown in orange",
    reported_attribute: "Reported attribute",
    reported_attribute_helper: "The attribute that tells when the entity's source last reported, shown under the group's row when nothing waits",
    names: "Names",
    names_helper: "Names of your own for this group's rows",
    names_entity: "Entity",
    names_name: "Name",
    install_action: "Update all",
    install_action_helper: "What the Update all button does, such as a script that updates one device after another. Without it, there is no such button.",
    queue_entity: "Update queue sensor",
    queue_entity_helper: "A sensor that keeps track of how the update queue progresses. With it the card remembers its state even when the page is reloaded. The README describes the sensor's format.",
    clear_action: "Clear",
    clear_action_helper: "What the Clear button does, such as a script that empties the update queue sensor. Without it, the update queue's rows can't be cleared from the card.",
    refresh_action: "Check for updates",
    refresh_action_helper: "What the refresh button in the header does, such as a script that reads the devices' versions again. Without it, there is no such button.",
    list_rows: "Greatest height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls.",
    when_quiet: "When nothing is waiting",
    when_quiet_groups: "A row for each group",
    when_quiet_tiles: "Tiles of what there is",
    when_quiet_line: "One line"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "P\xE4ivityskortti",
    description: "P\xE4ivitysentiteetit listalla ja ryhmiteltyn\xE4, esim. integraation tai alueen perusteella",
    title: "P\xE4ivitykset",
    invalid_configuration: "Virheelliset asetukset",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    invalid_when_quiet: "Virheellinen when_quiet. Sen on oltava groups, tiles tai line.",
    invalid_layout: "Virheellinen layout. Sen on oltava full tai line.",
    invalid_read_only: "Virheellinen read_only. Sen on oltava true tai false.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    add_entities: "Lis\xE4\xE4 entiteetit kortin asetuksista",
    no_entities: "P\xE4ivitysentiteettej\xE4 ei l\xF6ydy",
    all_current: "Kaikki ajan tasalla",
    current_unreachable: "Ajan tasalla \xB7 {n} ei tavoitettavissa",
    pending_count: "{n} odottaa p\xE4ivityst\xE4",
    attention_count: "{n} vaatii huomiota",
    all_updated: "Kaikki p\xE4ivitetty",
    current_count: "{n} ajan tasalla",
    unreachable_count: "{n} ei tavoitettavissa",
    missing_count: "{n} ei l\xF6ydy",
    reported: "raportoitu {time}",
    show: "N\xE4yt\xE4",
    hide: "Piilota",
    install: "P\xE4ivit\xE4 {name}",
    update_all: "P\xE4ivit\xE4 kaikki",
    update_all_running: "P\xE4ivitet\xE4\xE4n kaikkia",
    clear: "Kuittaa",
    refresh: "Tarkista p\xE4ivitykset",
    refreshing: "Tarkistetaan p\xE4ivityksi\xE4",
    stop: "Pys\xE4yt\xE4",
    stop_confirm: "Pys\xE4ytet\xE4\xE4nk\xF6 p\xE4ivitys? Juuri meneill\xE4\xE4n oleva p\xE4ivitys voi viel\xE4 ajautua loppuun.",
    updating: "P\xE4ivitet\xE4\xE4n {name}",
    progress: "{at}/{n}",
    failed: "{name} ei p\xE4ivittynyt",
    not_installed: "P\xE4ivitys p\xE4\xE4ttyi, mutta versio on yh\xE4 {version}"
  },
  tile: {
    devices: "Laitteita",
    groups: "Ryhmi\xE4",
    unreachable: "Ei tavoitettavissa"
  },
  status: {
    running: "P\xE4ivitet\xE4\xE4n",
    done: "P\xE4ivitetty",
    failed: "Ep\xE4onnistui",
    unreachable: "Ei tavoitettavissa"
  },
  line: {
    pending: "{n} odottaa",
    devices_one: "{n} laite",
    devices_other: "{n} laitetta"
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 kaiken. Rivi on yksi ainoa rivi, jossa on kortin tila ja sen painike.",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    read_only: "Vain luku",
    read_only_helper: "Kortille ei lis\xE4t\xE4 painikkeita. Tarkoitettu staattiselle kojelaudalle, esim. kioskin\xE4yt\xF6lle, joka ei tue kosketusta.",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Piilotetun otsikon paikalla n\xE4ytet\xE4\xE4n p\xE4ivitysten tilanne.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    kind_filter: "Automaattinen",
    kind_filter_helper: "P\xE4ivitykset integraation ja alueen mukaan. Uudet entiteetit ilmestyv\xE4t kortille automaattisesti.",
    kind_list: "Valitut entiteetit",
    kind_list_helper: "Vain itse lis\xE4\xE4m\xE4si entiteetit, my\xF6s laskuri- ja ongelma-anturit",
    groups: "Ryhm\xE4t",
    groups_none: "Ei ryhmi\xE4, joten kaikki p\xE4ivitysentiteetit n\xE4ytet\xE4\xE4n",
    group_add: "Lis\xE4\xE4 ryhm\xE4",
    group_cancel: "Peruuta",
    group_unnamed: "Ryhm\xE4 {number}",
    group_name: "Nimi",
    group_name_helper: "N\xE4ytet\xE4\xE4n ryhm\xE4n yl\xE4puolella. J\xE4t\xE4 tyhj\xE4ksi, jos ryhm\xE4 ei tarvitse otsikkoa.",
    summary_all: "Kaikki p\xE4ivitysentiteetit",
    summary_areas_one: "{count} alue",
    summary_areas_other: "{count} aluetta",
    summary_exclude_areas_one: "{count} alue pois",
    summary_exclude_areas_other: "{count} aluetta pois",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista",
    integration: "Integraatio",
    integration_helper: "Vain t\xE4m\xE4n integraation p\xE4ivitysentiteetit",
    areas: "Alueet",
    areas_helper: "Vain n\xE4iden alueiden p\xE4ivitysentiteetit, entiteetin oman tai sen laitteen alueen mukaan",
    exclude_areas: "Pois j\xE4tett\xE4v\xE4t alueet",
    exclude_areas_helper: "Ei p\xE4ivitysentiteettej\xE4 n\xE4ilt\xE4 alueilta",
    exclude: "Pois j\xE4tett\xE4v\xE4t entiteetit",
    exclude_helper: "P\xE4ivitysentiteetit, joita ei koskaan n\xE4ytet\xE4 t\xE4ss\xE4",
    entities: "Entiteetit",
    entities_none: "Ei entiteettej\xE4",
    entities_one: "{count} entiteetti",
    entities_other: "{count} entiteetti\xE4",
    entity_add: "Lis\xE4\xE4 entiteetti",
    entity_new: "Uusi entiteetti",
    entity: "Entiteetti",
    entity_helper: "P\xE4ivitysentiteetti, odottavia p\xE4ivityksi\xE4 laskeva anturi tai ongelma-anturi, joka n\xE4ytet\xE4\xE4n vain p\xE4\xE4ll\xE4 ollessaan",
    entity_name: "Nimi",
    entity_name_helper: "N\xE4ytet\xE4\xE4n kortin antaman nimen sijaan",
    list_attribute: "Luettelon attribuutti",
    list_attribute_helper: "Attribuutti, joka luettelee odottavat p\xE4ivitykset. Luettelo n\xE4ytet\xE4\xE4n, kun rivi avataan.",
    reason_attribute: "Syyn attribuutti",
    reason_attribute_helper: "Attribuutti, joka kertoo ongelman syyn",
    age_attribute: "I\xE4n attribuutti",
    age_attribute_helper: "Attribuutti, joka kertoo, montako p\xE4iv\xE4\xE4 vanhin p\xE4ivitys on odottanut",
    age_days: "Liian vanha, p\xE4iv\xE4\xE4",
    age_days_helper: "N\xE4in monesta p\xE4iv\xE4st\xE4 alkaen rivin lukema n\xE4ytet\xE4\xE4n oranssina",
    reported_attribute: "Raportointiajan attribuutti",
    reported_attribute_helper: "Attribuutti, joka kertoo, milloin entiteetin l\xE4hde viimeksi raportoi. N\xE4ytet\xE4\xE4n ryhm\xE4n rivin alla, kun mik\xE4\xE4n ei odota.",
    names: "Nimet",
    names_helper: "Omat nimet t\xE4m\xE4n ryhm\xE4n riveille",
    names_entity: "Entiteetti",
    names_name: "Nimi",
    install_action: "P\xE4ivit\xE4 kaikki",
    install_action_helper: "Mit\xE4 P\xE4ivit\xE4 kaikki -painike tekee, esimerkiksi skripti, joka p\xE4ivitt\xE4\xE4 laitteet yksi kerrallaan. Jos j\xE4t\xE4t asetuksen tyhj\xE4ksi, P\xE4ivit\xE4 kaikki -painiketta ei n\xE4ytet\xE4.",
    queue_entity: "P\xE4ivitysjonon anturi",
    queue_entity_helper: "Anturi, joka pit\xE4\xE4 kirjaa siit\xE4, miten p\xE4ivitysjono etenee. Sen avulla kortti muistaa tilansa, vaikka sivu ladattaisiin uudelleen. Anturin muoto on kuvattu README:ss\xE4.",
    clear_action: "Kuittaa",
    clear_action_helper: "Mit\xE4 Kuittaa-painike tekee, esimerkiksi skripti, joka tyhjent\xE4\xE4 p\xE4ivitysjonon anturin. Jos j\xE4t\xE4t asetuksen tyhj\xE4ksi, p\xE4ivitysjonon rivej\xE4 ei voi kuitata kortilta.",
    refresh_action: "Tarkista p\xE4ivitykset",
    refresh_action_helper: "Mit\xE4 otsikon tarkistuspainike tekee, esimerkiksi skripti, joka lukee laitteiden versiot uudelleen. Jos j\xE4t\xE4t asetuksen tyhj\xE4ksi, painiketta ei n\xE4ytet\xE4.",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii.",
    when_quiet: "Kun mik\xE4\xE4n ei odota",
    when_quiet_groups: "Rivi jokaiselle ryhm\xE4lle",
    when_quiet_tiles: "Laatat siit\xE4, mit\xE4 on",
    when_quiet_line: "Yksi rivi"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
var WHEN_QUIET = ["groups", "tiles", "line"];

// src/updates.ts
var KINDS = { update: "update", sensor: "count", binary_sensor: "problem" };
function kindOf(entityId) {
  return KINDS[entityId.split(".")[0]];
}
function updateEntities(hass) {
  return Object.keys(hass.states).filter((id) => id.startsWith("update.") && !hass.entities?.[id]?.hidden);
}
function updateIntegrations(hass) {
  const platforms = updateEntities(hass).map((id) => hass.entities?.[id]?.platform);
  return [...new Set(platforms.filter((p4) => !!p4))].sort();
}
function areaOf(hass, entityId) {
  const entry = hass.entities?.[entityId];
  if (entry?.area_id) {
    return entry.area_id;
  }
  return entry?.device_id && hass.devices?.[entry.device_id]?.area_id || void 0;
}
function listed(source) {
  const seen = /* @__PURE__ */ new Set();
  return (source.entities ?? []).map((item) => typeof item === "string" ? { entity: item } : item).filter((item) => !!item?.entity && !seen.has(item.entity) && !!seen.add(item.entity));
}
function listedEntities(config) {
  const groups = groupConfigs(config);
  return groups.every((group) => group.entities !== void 0) ? [...new Set(groups.flatMap((group) => listed(group).map((item) => item.entity)))] : void 0;
}
function groupEntities(hass, group) {
  if (group.entities !== void 0) {
    return listed(group).map((item) => item.entity).filter((id) => kindOf(id) !== void 0 && hass.states[id] !== void 0);
  }
  const exclude = new Set(group.exclude ?? []);
  return updateEntities(hass).filter((id) => {
    if (exclude.has(id) || group.integration && hass.entities?.[id]?.platform !== group.integration) {
      return false;
    }
    const area = areaOf(hass, id);
    if (group.areas?.length && (!area || !group.areas.includes(area))) {
      return false;
    }
    return !(area && group.exclude_areas?.includes(area));
  });
}
var FILTER_KEYS = ["integration", "areas", "exclude_areas", "exclude"];
var ATTRIBUTE_KEYS = ["list_attribute", "reason_attribute", "age_attribute", "age_days", "reported_attribute"];
var ATTRIBUTES_BY_KIND = {
  update: ["age_attribute", "age_days", "reported_attribute"],
  count: ["list_attribute", "age_attribute", "age_days", "reported_attribute"],
  problem: ["reason_attribute", "reported_attribute"]
};
function normalizeConfig(config) {
  const { names: old, ...rest } = config;
  const valid = (names) => (names ?? []).filter((n5) => n5?.entity && n5.name);
  const cardNames = valid(old);
  const groups = config.groups?.length || cardNames.length ? groupConfigs(config) : void 0;
  return { ...rest, ...groups ? { groups: groups.map((group) => normalizeGroup(group, cardNames, valid(group.names))) } : {} };
}
function normalizeGroup(group, cardNames, groupNames) {
  const names = new Map([...cardNames, ...groupNames].map((n5) => [n5.entity, n5.name]));
  if (!group.entities) {
    const rest2 = { ...group };
    delete rest2.entities;
    return cardNames.length ? { ...rest2, names: [...names].map(([entity, name]) => ({ entity, name })) } : rest2;
  }
  const exclude = new Set(group.exclude ?? []);
  const entities = group.entities.map((item) => typeof item === "string" ? { entity: item } : { ...item, entity: item?.entity ?? "" }).filter((item) => !exclude.has(item.entity)).map((item) => {
    const kind = kindOf(item.entity);
    const shared = Object.fromEntries((kind ? ATTRIBUTES_BY_KIND[kind] : []).map((key) => [key, item[key] ?? group[key]]));
    const merged = { ...item, name: item.name ?? names.get(item.entity), ...shared };
    return Object.fromEntries(Object.entries(merged).filter(([, value]) => value !== void 0));
  });
  const rest = { ...group, entities };
  for (const key of [...FILTER_KEYS, ...ATTRIBUTE_KEYS, "names"]) {
    delete rest[key];
  }
  return rest;
}
function groupConfigs(config) {
  return config.groups?.length ? config.groups : [{}];
}
function isDown(state) {
  return state.state === "unavailable" || state.entity_id.startsWith("binary_sensor.") && state.attributes.device_class === "connectivity" && state.state === "off";
}
function deviceCounts(hass) {
  const counts = /* @__PURE__ */ new Map();
  for (const entry of Object.values(hass.entities ?? {})) {
    const state = entry?.device_id ? hass.states[entry.entity_id] : void 0;
    if (!entry?.device_id || !state) {
      continue;
    }
    const count = counts.get(entry.device_id) ?? { states: 0, down: 0, updates: 0 };
    count.states += 1;
    count.down += isDown(state) ? 1 : 0;
    count.updates += entry.entity_id.startsWith("update.") ? 1 : 0;
    counts.set(entry.device_id, count);
  }
  return counts;
}
function rowOf(hass, entityId, counts, options = {}) {
  const state = hass.states[entityId];
  const kind = kindOf(entityId);
  if (!state || !kind) {
    return void 0;
  }
  const attributes = state.attributes;
  const entry = hass.entities?.[entityId];
  const device = entry?.device_id ? hass.devices?.[entry.device_id] : void 0;
  const count = entry?.device_id ? counts.get(entry.device_id) : void 0;
  const ownName = hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || String(attributes.friendly_name ?? entityId);
  const deviceName = device ? device.name_by_user || device.name || ownName : ownName;
  let name = ownName;
  if (options.name) {
    name = options.name;
  } else if (kind !== "update") {
    name = deviceName;
  } else if (device && (count?.updates ?? 1) <= 1) {
    name = options.deviceShared ? hass.formatEntityName?.(state, [{ type: "entity" }]) || ownName : deviceName;
  }
  const title = typeof attributes.title === "string" && attributes.title ? attributes.title : void 0;
  const others = count ? count.states - 1 : 0;
  const othersDown = count ? count.down - (isDown(state) ? 1 : 0) : 0;
  const unreachable = state.state === "unavailable" || others > 0 && othersDown === others;
  const group = options.attributes;
  const age = group?.age_attribute ? Number(attributes[group.age_attribute]) : NaN;
  const old = group?.age_days ? age >= group.age_days : false;
  const stamp = group?.reported_attribute ? attributes[group.reported_attribute] : void 0;
  const reported = typeof stamp === "string" && !Number.isNaN(Date.parse(stamp)) ? Date.parse(stamp) : void 0;
  if (kind !== "update") {
    const attribute = kind === "count" ? group?.list_attribute : group?.reason_attribute;
    const listed2 = attribute ? attributes[attribute] : void 0;
    const items = Array.isArray(listed2) ? listed2.map(String) : typeof listed2 === "string" && listed2 ? [listed2] : [];
    const unit = attributes.unit_of_measurement;
    const pending = !unreachable && (kind === "count" ? Number(state.state) > 0 : state.state === "on");
    return {
      entity_id: entityId,
      kind,
      name,
      software: name,
      softwareKey: `\0${entityId}`,
      installed: "",
      latest: "",
      pending,
      installing: false,
      canInstall: false,
      unreachable,
      quantity: kind === "count" ? typeof unit === "string" && unit ? `${state.state} ${unit}` : state.state : void 0,
      items,
      old,
      reported
    };
  }
  const software = title ?? (device?.entry_type === "service" ? name : entry?.platform ?? ownName);
  const progress = attributes.in_progress;
  return {
    entity_id: entityId,
    kind,
    name,
    software,
    softwareKey: `${entry?.platform ?? ""}\0${software}`,
    installed: versionText(attributes.installed_version),
    latest: versionText(attributes.latest_version),
    pending: state.state === "on" && !unreachable,
    installing: progress === true || typeof progress === "number",
    canInstall: (Number(attributes.supported_features ?? 0) & FEATURE_INSTALL) !== 0,
    unreachable,
    old,
    reported
  };
}
function versionText(value) {
  return value === null || value === void 0 ? "" : String(value);
}
function groupsOf(hass, config, language) {
  const counts = deviceCounts(hass);
  const collator = new Intl.Collator(language);
  return groupConfigs(config).map((group, index) => {
    const entities = groupEntities(hass, group);
    const items = new Map(listed(group).map((item) => [item.entity, item]));
    const names = new Map((group.names ?? []).map((entry) => [entry?.entity, entry?.name]));
    const options = (id) => {
      const item = items.get(id);
      return {
        name: item?.name ?? names.get(id),
        deviceShared: shared(id),
        attributes: group.entities !== void 0 ? item : group
      };
    };
    const perDevice = /* @__PURE__ */ new Map();
    for (const id of entities) {
      const device = hass.entities?.[id]?.device_id;
      if (device) {
        perDevice.set(device, (perDevice.get(device) ?? 0) + 1);
      }
    }
    const shared = (id) => (perDevice.get(hass.entities?.[id]?.device_id ?? "") ?? 0) > 1;
    return {
      key: String(index),
      name: group.name || void 0,
      rows: entities.map((id) => rowOf(hass, id, counts, options(id))).filter((row) => row !== void 0 && (row.kind !== "problem" || row.pending)).sort((a3, b3) => collator.compare(a3.name, b3.name)),
      entities,
      missing: [...items.keys()].filter((id) => !entities.includes(id))
    };
  });
}
function bunchesOf(rows) {
  const byKey = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const key = `${row.softwareKey}\0${row.latest}`;
    byKey.set(key, [...byKey.get(key) ?? [], row]);
  }
  const bunches = [];
  const bunched = /* @__PURE__ */ new Set();
  for (const [key, members] of byKey) {
    if (members.length < BUNCH_MIN) {
      continue;
    }
    const from = members.every((row) => row.installed === members[0].installed) ? members[0].installed : void 0;
    bunches.push({ key, software: members[0].software, latest: members[0].latest, from, rows: members });
    members.forEach((row) => bunched.add(row.entity_id));
  }
  return { bunches, singles: rows.filter((row) => !bunched.has(row.entity_id)) };
}
function scriptOf(action) {
  if (!action || !["perform-action", "call-service"].includes(action.action)) {
    return void 0;
  }
  const service = action.perform_action ?? action.service;
  if (service === "script.turn_on") {
    const target = action.target?.entity_id;
    const ids = Array.isArray(target) ? target : target ? [target] : [];
    return ids.length === 1 && ids[0].startsWith("script.") ? ids[0] : void 0;
  }
  if (service?.startsWith("script.") && !["script.turn_off", "script.toggle", "script.reload"].includes(service)) {
    return service;
  }
  return void 0;
}
function startOf(row) {
  return { from: row.installed, to: row.latest, software: row.software, softwareKey: row.softwareKey };
}
function statusOf(row, install, now) {
  if (!install) {
    return row.installing ? "running" : "pending";
  }
  if (install.queued && install.queued !== "failed") {
    return install.queued === "queued" ? "waiting" : install.queued;
  }
  if (install.doneAt !== void 0 || row.installed !== "" && row.installed !== install.from) {
    return "done";
  }
  if (install.error || install.queued) {
    return "failed";
  }
  if (row.installing) {
    return "running";
  }
  if (install.by === "run") {
    return "waiting";
  }
  return install.settled === void 0 || now - install.settled < VERSION_WAIT ? "running" : "failed";
}
var QUEUE_STATUSES = ["queued", "running", "done", "failed"];
function queueOf(hass, entityId) {
  const state = entityId ? hass.states[entityId] : void 0;
  if (!state || state.state === "unavailable") {
    return void 0;
  }
  const items = Array.isArray(state.attributes.items) ? state.attributes.items : [];
  return {
    running: state.state === "running",
    changed: Date.parse(state.last_changed),
    items: items.filter((item) => item !== null && typeof item === "object").filter((item) => typeof item.entity_id === "string" && QUEUE_STATUSES.includes(item.status)).map((item) => ({
      entity_id: item.entity_id,
      status: item.status,
      from: versionText(item.from),
      to: versionText(item.to),
      error: typeof item.error === "string" && item.error ? item.error : void 0
    }))
  };
}
function queueInstalls(queue, rows, previous, now) {
  const installs = new Map([...previous].filter(([, install]) => install.by === "row"));
  for (const item of queue.items) {
    const row = rows.get(item.entity_id);
    const own = installs.get(item.entity_id);
    if (!row || own && (!queue.running || statusOf(row, own, now) === "running")) {
      continue;
    }
    const last = previous.get(item.entity_id);
    const start = startOf(row);
    const install = {
      ...start,
      ...last ? { software: last.software, softwareKey: last.softwareKey } : {},
      from: item.from || start.from,
      to: item.to || start.to,
      by: "run",
      queued: item.status,
      error: item.error
    };
    if (!queue.running) {
      const done = statusOf(row, install, now) === "done";
      const settled = !row.pending && !row.unreachable;
      if (done ? now - queue.changed > DONE_KEEP : settled) {
        continue;
      }
    }
    installs.delete(item.entity_id);
    installs.set(item.entity_id, install);
  }
  return installs;
}

// src/editor.ts
var ROW_DOMAINS = ["update", "sensor", "binary_sensor"];
var FILTER_KEYS2 = ["integration", "areas", "exclude_areas", "exclude", "names"];
var TYPED = ["title", "name", "list_attribute", "reason_attribute", "age_attribute", "reported_attribute"];
var KIND_ICONS = { filter: "mdi:filter-outline", list: "mdi:format-list-bulleted" };
var empty = (value) => value === void 0 || value === null || String(value).trim() === "" || Array.isArray(value) && value.length === 0;
function tidy(value) {
  return Object.fromEntries(Object.entries(value).filter(([, field]) => !empty(field)));
}
function groupKind(group) {
  return group?.entities !== void 0 ? "list" : "filter";
}
function tidyEntity(item) {
  const kind = kindOf(item.entity ?? "");
  const allowed = /* @__PURE__ */ new Set(["name", ...kind ? ATTRIBUTES_BY_KIND[kind] : []]);
  const rest = tidy(Object.fromEntries(Object.entries(item).filter(([key]) => allowed.has(key))));
  if (!rest.age_attribute) {
    delete rest.age_days;
  }
  return { entity: item.entity ?? "", ...rest };
}
function withFilters(group, value) {
  const rest = { ...group };
  for (const key of FILTER_KEYS2) delete rest[key];
  const names = (value.names ?? []).filter((entry) => entry?.entity || entry?.name);
  return { ...rest, ...tidy({ ...Object.fromEntries(FILTER_KEYS2.map((key) => [key, value[key]])), names }) };
}
function typedText(after, before) {
  return typedOnly(after, before, TYPED);
}
var UpdatesCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:updates-card" };
    this.choosing = false;
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = normalizeConfig(config);
  }
  render() {
    if (!this.hass) return A;
    const line = this.config.layout === "line";
    const customIcon = iconModeOf(this.config) === "custom";
    return b2`${this.form(
      [
        layoutField(LAYOUTS, (key) => this.text(key)),
        ...line ? [] : [{ name: "title", selector: { text: {} } }],
        dropdown("icon_mode", ICON_MODES, (key) => this.text(key)),
        ...customIcon ? [{ name: "icon", selector: { icon: {} } }] : [],
        ...customIcon && !this.config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]
      ],
      {
        layout: this.config.layout ?? LAYOUTS[0],
        title: this.config.title,
        icon_mode: iconModeOf(this.config),
        icon: this.config.icon,
        icon_color: this.config.icon_color ?? true
      },
      (value) => this.setTop(value)
    )}
        ${this.groupList()}
        ${this.form(
      [
        ...line ? [] : [dropdown("when_quiet", WHEN_QUIET, (key) => this.text(key))],
        ...line ? [] : listRowsField(heightStyle(this.config, "grid") !== ""),
        { name: "read_only", selector: { boolean: {} } },
        // A card with no buttons has nothing to update everything with.
        ...this.config.read_only ? [] : [{ name: "install_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }],
        { name: "queue_entity", selector: { entity: { filter: { domain: "sensor" } } } },
        // Without a queue sensor the card clears its own rows, with nothing to set.
        ...this.config.read_only || !this.config.queue_entity ? [] : [{ name: "clear_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }],
        ...this.config.read_only ? [] : [{ name: "refresh_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }]
      ],
      {
        ...this.config,
        when_quiet: this.config.when_quiet ?? WHEN_QUIET[0],
        list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS
      },
      (value) => this.setTop(value)
    )}`;
  }
  form(schema, data, changed) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => this.helper(entry.name)}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed(event.detail.value);
    }}
        ></ha-form>`;
  }
  /** The kind a group was added as, and the fields of that kind only. */
  source(index) {
    const group = this.config.groups?.[index] ?? {};
    const kind = groupKind(group);
    const label = b2`<div class="kind">
            <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
            <span class="text"><b>${this.text(`editor.kind_${kind}`)}</b><small>${this.text(`editor.kind_${kind}_helper`)}</small></span>
        </div>`;
    if (kind === "list") {
      return b2`${label}${this.entityList(index)}`;
    }
    const fields = [
      {
        name: "integration",
        selector: {
          select: {
            mode: "dropdown",
            options: [{ value: "", label: "\u2013" }, ...this.integrationList().map((value) => ({ value, label: value }))]
          }
        }
      },
      { name: "areas", selector: { area: { multiple: true } } },
      { name: "exclude_areas", selector: { area: { multiple: true } } },
      { name: "exclude", selector: { entity: { multiple: true, filter: { domain: "update" } } } },
      {
        name: "names",
        selector: {
          object: {
            multiple: true,
            label_field: "name",
            fields: {
              entity: {
                label: this.text("editor.names_entity"),
                required: true,
                selector: { entity: { filter: { domain: "update" } } }
              },
              name: { label: this.text("editor.names_name"), required: true, selector: { text: {} } }
            }
          }
        }
      }
    ];
    return b2`${label}${this.form(fields, { integration: "", ...group }, (value) => this.setGroup(index, withFilters(group, value)))}`;
  }
  integrationList() {
    const hass = this.hass;
    if (this.integrations?.entities !== hass.entities) {
      this.integrations = { entities: hass.entities, found: updateIntegrations(hass) };
    }
    return this.integrations.found;
  }
  /** The groups, each a row that opens its settings under it, and the kinds to choose from while one is being added. */
  groupList() {
    const groups = this.config.groups ?? [];
    const row = (group, index) => ({
      icon: KIND_ICONS[groupKind(group)],
      title: this.groupName(group, index),
      sub: this.groupSummary(index),
      open: this.openGroup === index,
      toggle: () => this.toggleGroup(index),
      tools: editorTools(
        index,
        groups.length,
        this.toolTexts(),
        (by) => this.moveGroup(index, by),
        () => this.removeGroup(index)
      ),
      form: () => b2`${this.form(
        [{ name: "group_name", selector: { text: {} } }],
        { group_name: group.name },
        (value) => this.setGroupName(index, value.group_name)
      )}
                ${this.source(index)}`
    });
    const choices = this.choosing ? b2`<div class="choices">
                  ${["filter", "list"].map(
      (kind) => b2`<button class="choice" @click=${() => this.addGroup(kind)}>
                              <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
                              <span class="text"
                                  ><b>${this.text(`editor.kind_${kind}`)}</b><small>${this.text(`editor.kind_${kind}_helper`)}</small></span
                              >
                          </button>`
    )}
              </div>` : A;
    return editorList(
      groups.map(row),
      {
        heading: this.text("editor.groups"),
        none: this.text("editor.groups_none"),
        add: this.text(this.choosing ? "editor.group_cancel" : "editor.group_add")
      },
      () => this.choosing = !this.choosing,
      { adding: this.choosing, after: choices }
    );
  }
  toolTexts() {
    return { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
  }
  groupName(group, index) {
    return group.name || this.text("editor.group_unnamed").replace("{number}", String(index + 1));
  }
  /** What a group holds, in a few words: its filters, or how many entities it lists. */
  groupSummary(index) {
    const group = this.config.groups?.[index] ?? {};
    if (groupKind(group) === "list") {
      const count2 = (group.entities ?? []).length;
      return this.text(count2 === 1 ? "editor.entities_one" : "editor.entities_other").replace("{count}", String(count2));
    }
    const count = (key, list) => list?.length ? this.text(`editor.${key}_${list.length === 1 ? "one" : "other"}`).replace("{count}", String(list.length)) : "";
    const parts = [
      group.integration ?? "",
      count("summary_areas", group.areas),
      count("summary_exclude_areas", group.exclude_areas)
    ].filter(Boolean);
    return parts.length ? parts.join(" \xB7 ") : this.text("editor.summary_all");
  }
  /** A group's listed entities, each a row that opens its settings under it. A list's rows are sorted by name, so they have no order to move. */
  entityList(group) {
    const row = (item, index) => {
      const open = this.openEntity === index;
      const state = item.entity ? this.hass?.states[item.entity] : void 0;
      const title = item.name || state?.attributes.friendly_name || item.entity;
      return {
        icon: this.entityIcon(item.entity),
        title: title || this.text("editor.entity_new"),
        sub: item.entity,
        open,
        toggle: () => this.openEntity = open ? void 0 : index,
        tools: b2`<button class="editor-act" title=${this.text("editor.remove")} @click=${() => this.removeEntity(group, index)}>
                    <ha-icon icon="mdi:delete-outline"></ha-icon>
                </button>`,
        form: () => this.entityForm(group, index)
      };
    };
    return editorList(
      this.listOf(group).map(row),
      { heading: this.text("editor.entities"), none: this.text("editor.entities_none"), add: this.text("editor.entity_add") },
      () => this.addEntity(group),
      { nested: true }
    );
  }
  entityIcon(entity) {
    const kind = kindOf(entity);
    return kind === "count" ? "mdi:counter" : kind === "problem" ? "mdi:alert-circle-outline" : "mdi:package-up";
  }
  /** A listed entity's name and the attributes its kind of row reads, `age_days` once `age_attribute` is set. */
  entityForm(group, index) {
    const item = this.listOf(group)[index] ?? { entity: "" };
    const kind = kindOf(item.entity);
    const attributes = (kind ? ATTRIBUTES_BY_KIND[kind] : []).filter((name) => name !== "age_days" || item.age_attribute);
    const schema = [
      { name: "entity", required: true, selector: { entity: { filter: { domain: ROW_DOMAINS } } } },
      ...item.entity ? [{ name: "entity_name", selector: { text: {} } }] : [],
      ...attributes.map((name) => ({ name, selector: name === "age_days" ? { number: { min: 1, mode: "box" } } : { text: {} } }))
    ];
    return this.form(schema, { ...item, entity_name: item.name }, (value) => {
      const { entity_name: name, ...rest } = value;
      this.setEntity(group, index, { ...rest, name });
    });
  }
  listOf(group) {
    return (this.config.groups?.[group]?.entities ?? []).map((item) => typeof item === "string" ? { entity: item } : item);
  }
  setGroup(index, group, typed = false) {
    this.commit({ ...this.config, groups: (this.config.groups ?? []).map((old, i7) => i7 === index ? group : old) }, typed);
  }
  setEntities(group, entities, typed = false) {
    this.setGroup(group, { ...this.config.groups?.[group], entities }, typed);
  }
  setEntity(group, index, value) {
    const items = this.listOf(group);
    const before = items[index];
    items[index] = tidyEntity(value);
    this.setEntities(group, items, typedText(items[index], before));
  }
  removeEntity(group, index) {
    if (this.openEntity === index) this.openEntity = void 0;
    else if (this.openEntity !== void 0 && this.openEntity > index) this.openEntity -= 1;
    this.setEntities(
      group,
      this.listOf(group).filter((_2, i7) => i7 !== index)
    );
  }
  addEntity(group) {
    const items = [...this.listOf(group), { entity: "" }];
    this.openEntity = items.length - 1;
    this.setEntities(group, items);
  }
  toggleGroup(index) {
    this.openGroup = this.openGroup === index ? void 0 : index;
    this.openEntity = void 0;
  }
  setGroupName(index, name) {
    const rest = { ...this.config.groups?.[index] };
    delete rest.name;
    this.setGroup(index, name?.trim() ? { name, ...rest } : rest, true);
  }
  moveGroup(index, by) {
    const groups = [...this.config.groups ?? []];
    const target = index + by;
    if (target < 0 || target >= groups.length) return;
    [groups[index], groups[target]] = [groups[target], groups[index]];
    if (this.openGroup === index) this.openGroup = target;
    else if (this.openGroup === target) this.openGroup = index;
    this.commit({ ...this.config, groups });
  }
  removeGroup(index) {
    const groups = (this.config.groups ?? []).filter((_2, i7) => i7 !== index);
    if (this.openGroup === index) {
      this.openGroup = void 0;
      this.openEntity = void 0;
    } else if (this.openGroup !== void 0 && this.openGroup > index) {
      this.openGroup -= 1;
    }
    this.commit({ ...this.config, groups });
  }
  /** A new group opens, and a list starts with one entity to pick. */
  addGroup(kind) {
    const groups = [...this.config.groups ?? [], kind === "list" ? { entities: [{ entity: "" }] } : {}];
    this.choosing = false;
    this.openGroup = groups.length - 1;
    this.openEntity = kind === "list" ? 0 : void 0;
    this.commit({ ...this.config, groups });
  }
  /** The title and the settings below the groups. The forms fill in defaults, which the configuration leaves out. */
  setTop(value) {
    const config = { ...this.config, ...value };
    this.commit(config, typedText({ title: config.title }, { title: this.config.title }));
  }
  /** Tidies a configuration and hands it to Home Assistant. */
  commit(value, typed = false) {
    const config = { ...value };
    if (config.title == null) delete config.title;
    for (const key of ["groups", "install_action", "clear_action", "refresh_action"]) {
      if (empty(config[key])) delete config[key];
    }
    if (config.when_quiet === WHEN_QUIET[0]) delete config.when_quiet;
    if (config.layout === LAYOUTS[0]) delete config.layout;
    if (!config.read_only) delete config.read_only;
    if (!config.queue_entity) delete config.queue_entity;
    if (config.icon_mode === ICON_MODES[0]) {
      delete config.icon_mode;
      delete config.icon;
    }
    if (!config.icon) delete config.icon;
    if (config.icon_color !== false) delete config.icon_color;
    if (config.list_rows == null || config.list_rows === DEFAULT_LIST_ROWS) delete config.list_rows;
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
UpdatesCardEditor.styles = [
  editorListStyle,
  i`
            .kind,
            .choice {
                display: flex;
                align-items: center;
                gap: 10px;
                --mdc-icon-size: 20px;
            }
            .kind {
                margin: 12px 0;
                color: var(--secondary-text-color);
            }
            .choices {
                display: flex;
                flex-direction: column;
                gap: 6px;
                margin-top: 6px;
            }
            .choice {
                font: inherit;
                color: inherit;
                background: none;
                cursor: pointer;
                padding: 10px 12px;
                text-align: left;
                border: 1px solid var(--divider-color);
                border-radius: 8px;
            }
            .text {
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column;
            }
            .text b {
                font-weight: 500;
            }
            .text small {
                color: var(--secondary-text-color);
                font-size: 12px;
            }
            @media (hover: hover) {
                .choice:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], UpdatesCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], UpdatesCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], UpdatesCardEditor.prototype, "openGroup", 2);
__decorateClass([
  r5()
], UpdatesCardEditor.prototype, "openEntity", 2);
__decorateClass([
  r5()
], UpdatesCardEditor.prototype, "choosing", 2);
UpdatesCardEditor = __decorateClass([
  t3("updates-card-editor")
], UpdatesCardEditor);

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
function revealIn(scroller, first, last) {
  const box = scroller.getBoundingClientRect();
  const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
  if (down > 0) {
    scroller.scrollBy({ top: down, behavior: "smooth" });
  }
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty2 = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty2(long) || !cut(long) ? "words" : !empty2(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}

// src/updates-card.ts
var relativeFormats = /* @__PURE__ */ new Map();
console.info(
  `%c  UPDATES-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "updates-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/updates-card",
  preview: true
});
var px = (value) => parseFloat(value) || 0;
var handled = (runs) => runs.filter((i7) => i7.doneAt !== void 0 || i7.queued === "failed").length;
var SLACK_PX2 = 0.01;
var MIN_ROWS = 5;
var LIST_END_PX = 8;
var NARROW_PX = 400;
function slideLeft(part) {
  return [...part.querySelectorAll(".fold")].filter((fold) => !fold.parentElement?.closest(".fold:not(.open)")).reduce((sum, fold) => {
    const full = fold.classList.contains("open") ? fold.firstElementChild?.scrollHeight ?? 0 : 0;
    return sum + full - fold.getBoundingClientRect().height;
  }, 0);
}
var HEADER_ICONS = {
  current: "mdi:check-circle-outline",
  unreachable: "mdi:minus-circle-outline",
  pending: "mdi:arrow-up-circle-outline",
  problem: "mdi:alert-circle-outline",
  running: "mdi:sync",
  failed: "mdi:alert-circle-outline"
};
var STATELESS_ICON = "mdi:update";
function keyed(rows, render) {
  return c4(rows, (row) => row.entity_id, render);
}
function realAction(action) {
  return action?.action === "none" ? void 0 : action;
}
var UpdatesCard = class extends i4 {
  constructor() {
    super();
    this.open = false;
    this.opened = /* @__PURE__ */ new Set();
    this.installs = /* @__PURE__ */ new Map();
    this.now = Date.now();
    this.beside = false;
    this.sliding = false;
    this.narrow = false;
    this.lineFit = { rest: "words", label: true };
    this.tight = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    /** Whether the install-all script was running at the last update, whether its run has taken on its rows, and when it last stopped. */
    this.running = false;
    this.tookOn = false;
    this.groupList = [];
    /** The entities whose changes matter: the rows, the actions' scripts and the queue sensor. */
    this.watched = [];
    /** The rows' devices' other entities, which matter only for whether they exist and are down. */
    this.watchedSiblings = [];
    this.siblings = /* @__PURE__ */ new Map();
    this.toggleAll = () => {
      this.open = !this.open;
      this.slide();
    };
    /** A fold that has slid open is scrolled into view. */
    this.slid = (event) => {
      const target = event.target;
      if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) {
        return;
      }
      if (target.classList.contains("open")) {
        this.reveal(target);
      }
      const moving = [...this.renderRoot.querySelectorAll(".fold")].some(
        (fold) => fold !== target && (fold.getAnimations?.().length ?? 0) > 0
      );
      if (!moving) {
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
      }
    };
    /** Puts the finished and failed rows away. A queue sensor's go once its action has emptied it, on every screen. */
    this.clear = () => {
      const installs = [...this.installs];
      this.installs = new Map(installs.filter(([, install]) => install.queued));
      const action = realAction(this.config.clear_action);
      if (action && this.installs.size > 0) {
        this.act(action);
      }
    };
    new ScrollFade(
      this,
      () => this.renderRoot.querySelectorAll(".list"),
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("updates-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  setConfig(config) {
    if (!config || config.groups !== void 0 && !Array.isArray(config.groups) || config.names !== void 0 && !Array.isArray(config.names) || (config.groups ?? []).some(
      (group) => group === null || typeof group !== "object" || group.entities != null && !Array.isArray(group.entities)
    ) || // A quoted "false" would otherwise count as set, and a number as a title would fail later.
    config.hide_scrollbar != null && typeof config.hide_scrollbar !== "boolean" || config.title != null && typeof config.title !== "string") {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    const removed = removedOptions(config);
    if (removed.length > 0) {
      throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
    }
    if (!validRows(config, MIN_ROWS)) {
      throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(MIN_ROWS)));
    }
    if (!validHeight(config, MIN_ROWS)) {
      throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(MIN_ROWS))));
    }
    if (!validListRows(config)) {
      throw new Error(translate(browserLanguage(), "common.invalid_list_rows"));
    }
    if (config.when_quiet != null && !WHEN_QUIET.includes(config.when_quiet)) {
      throw new Error(translate(browserLanguage(), "common.invalid_when_quiet"));
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
      throw new Error(translate(browserLanguage(), "common.invalid_layout"));
    }
    if (config.read_only != null && typeof config.read_only !== "boolean") {
      throw new Error(translate(browserLanguage(), "common.invalid_read_only"));
    }
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw new Error(translate(browserLanguage(), "common.invalid_icon_mode"));
    }
    if (config.icon_color != null && typeof config.icon_color !== "boolean") {
      throw new Error(translate(browserLanguage(), "common.invalid_icon_color"));
    }
    this.config = normalizeConfig(config);
  }
  getCardSize() {
    return this.config?.layout === "line" ? 2 : cardSize(this.config ?? {});
  }
  /**
   * With no rows or height of its own the card follows its content, which the layout tab calls automatic. The line is
   * always one row.
   */
  getGridOptions() {
    if (this.config?.layout === "line") {
      return { columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 };
    }
    const rows = gridRows(this.config ?? {});
    return { columns: 12, min_columns: 6, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  /** Whether the title is set empty or to spaces, the one way to have none in the editor, so the status line takes its place. */
  untitled() {
    return this.config?.title?.trim() === "";
  }
  /** The header: the icon and the title, or without a title the status line in its place, and the line under it. */
  header(icon, title, status, action = A) {
    if (this.untitled()) {
      return b2`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title hd-status" title=${status}>${status}</div>
                ${action}
            </div>`;
    }
    return b2`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title" title=${title}>${title}</div>
                ${action}
            </div>
            <div class="look-sub hd-sub" title=${status}>${status}</div>`;
  }
  connectedCallback() {
    super.connectedCallback();
    this.now = Date.now();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.timer = void 0;
    window.clearInterval(this.minuteTimer);
    this.minuteTimer = void 0;
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    window.clearTimeout(this.slideTimer);
    this.sliding = false;
  }
  updated() {
    if (!this.isConnected) {
      return;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      this.resizes?.observe(card);
    }
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      const width = this.renderRoot.querySelector("ha-card")?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      if (this.config?.layout === "line") {
        this.fitLine();
        return;
      }
      if (!this.measureAction()) {
        return;
      }
      if (this.measureBeside()) {
        this.fillRows();
      }
    });
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
   * that leaves over goes to a list that scrolls, and otherwise is between the list and the line under it. The height
   * is the one the card comes to once its folds have slid, so the card slides there with them rather than a row at a time.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card) {
      return;
    }
    if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
      card.style.minHeight = "";
      list?.style.removeProperty("max-height");
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    if (!list) {
      card.style.minHeight = "";
      const end = card.lastElementChild?.getBoundingClientRect().bottom ?? box.top;
      card.style.minHeight = `${wholeRows(end - box.top + foot - SLACK_PX2)}px`;
      return;
    }
    const line = list.nextElementSibling;
    const under = (line instanceof HTMLElement ? LIST_END_PX + line.getBoundingClientRect().height : 0) + foot;
    const listBox = list.getBoundingClientRect();
    const tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
    const fill = filledHeights(listBox.top - box.top + under, tall, listHeight(this.config ?? {}));
    card.style.minHeight = `${fill.card}px`;
    if (fill.list === void 0) {
      list.style.removeProperty("max-height");
    } else {
      list.style.maxHeight = `${fill.list}px`;
    }
  }
  /**
   * Puts the waiting rows' and bunches' versions beside their names only when they fit there: when a name's longest word,
   * the gap and the whole version fit in the row's texts, and no row is taller than with its version under its name. Then
   * every such row, shut folds' included, so the list keeps one layout. The list is held to its drawn height meanwhile,
   * its overflow clipped, so nothing around it moves. Returns false when the layout changed.
   */
  measureBeside() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    const infos = list ? [...list.querySelectorAll(".row:not(.sib) > .info, .sum > .info")] : [];
    if (!card || !list?.clientWidth || infos.length === 0) {
      return true;
    }
    const heights = () => infos.map((info) => px(getComputedStyle(info).height));
    const was = card.classList.contains("beside");
    const content = list.firstElementChild;
    list.style.height = `${Math.round(px(getComputedStyle(list).height) * 64) / 64}px`;
    list.style.overflow = "hidden";
    list.style.overflowAnchor = "none";
    content?.style.setProperty("min-height", `${Math.round(px(getComputedStyle(content).height) * 64) / 64}px`);
    card.classList.remove("beside");
    const under = heights();
    card.classList.add("beside");
    const sideBySide = heights();
    card.classList.add("measuring");
    const fits = infos.every((info, i7) => {
      const style = getComputedStyle(info);
      const parts = [...info.children].reduce((sum, part) => sum + px(getComputedStyle(part).width), 0);
      return parts + px(style.columnGap) <= px(style.width) + SLACK_PX2 && sideBySide[i7] <= under[i7] + SLACK_PX2;
    });
    card.classList.remove("measuring");
    card.classList.toggle("beside", was);
    list.style.height = "";
    list.style.overflow = "";
    list.style.overflowAnchor = "";
    content?.style.removeProperty("min-height");
    if (fits === this.beside) return true;
    this.beside = fits;
    return false;
  }
  /**
   * The header's button gives up its text when the title would be cut short beside it, as measured with the text shown.
   * Returns false when that changed.
   */
  measureAction() {
    const card = this.renderRoot.querySelector("ha-card");
    const texts = card?.querySelector(".action") ? [...card.querySelectorAll(".look-header .look-title")] : [];
    if (!card || texts.length === 0) {
      return true;
    }
    const was = card.classList.contains("tight");
    card.classList.remove("tight");
    const cut = texts.some((text) => text.scrollWidth > text.clientWidth);
    card.classList.toggle("tight", was);
    if (cut === this.tight) {
      return true;
    }
    this.tight = cut;
    return false;
  }
  /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
  cardStyle() {
    return heightStyle(this.config ?? {}, this.layout) || `--uc-list: ${listHeight(this.config ?? {})}px`;
  }
  /** A fold set sliding, until its slide ends, or a second in case no end comes. */
  slide() {
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => this.sliding = false, 1e3);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
      void this.updateComplete.then(
        () => requestAnimationFrame(() => {
          this.renderRoot.querySelectorAll(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
          window.clearTimeout(this.slideTimer);
          this.sliding = false;
        })
      );
    }
  }
  /** Scrolls the list to show a fold that opened, with the line that opened it, as it may have opened under the list's edge. */
  reveal(fold) {
    const scroller = fold.closest(".list");
    if (!scroller) {
      return;
    }
    const opener = fold.previousElementSibling;
    const panel = fold.parentElement;
    const last = panel?.classList.contains("panel") && panel.lastElementChild === fold ? panel : fold;
    revealIn(scroller, opener instanceof HTMLElement && opener.matches(".sum, .off-line") ? opener : fold, last);
  }
  cardClass() {
    const held = heightStyle(this.config ?? {}, this.layout) !== "";
    return [
      held ? "held" : "follows",
      this.beside && "beside",
      this.narrow && "narrow",
      this.tight && "tight",
      this.sliding && "look-sliding"
    ].filter(Boolean).join(" ");
  }
  shouldUpdate(changed) {
    if (!this.config || !changed.has("hass") || changed.size > 1) {
      return true;
    }
    const previous = changed.get("hass");
    if (!previous || !this.hass) {
      return true;
    }
    if (previous.entities !== this.hass.entities || previous.devices !== this.hass.devices || previous.areas !== this.hass.areas || (previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)) {
      return true;
    }
    const hass = this.hass;
    const down = (states, id) => states[id] ? isDown(states[id]) : void 0;
    return this.watched.some((id) => previous.states[id] !== hass.states[id]) || this.watchedSiblings.some((id) => down(previous.states, id) !== down(hass.states, id));
  }
  /** Works out the groups, follows the install-all script and the installs, and keeps a clock running while one goes on. */
  willUpdate() {
    if (!this.hass || !this.config) {
      return;
    }
    const hass = this.hass;
    this.groupList = groupsOf(hass, this.config, this.language());
    const rows = new Map(this.groupList.flatMap((g2) => g2.rows.map((r6) => [r6.entity_id, r6])));
    const script = scriptOf(this.config.install_action);
    const queue = queueOf(hass, this.config.queue_entity);
    const installs = queue ? queueInstalls(queue, rows, this.installs, this.now) : new Map(this.installs);
    const runOn = queue ? queue.running : !!script && hass.states[script]?.state === "on";
    if (!queue && runOn && !this.running) {
      for (const [id, install] of installs) {
        if (install.by === "run") {
          installs.delete(id);
        }
      }
      this.tookOn = false;
    }
    for (const [id, install] of installs) {
      const row = rows.get(id);
      if (row?.pending && statusOf(row, install, this.now) === "done" && !(install.by === "run" && runOn)) {
        installs.delete(id);
      }
    }
    if (!queue && runOn) {
      let took = false;
      for (const row of rows.values()) {
        const own = installs.get(row.entity_id);
        const ownStatus = own?.by === "row" ? statusOf(row, own, this.now) : void 0;
        const starting = !this.tookOn && own?.by !== "run" && ownStatus !== "running";
        if (row.pending && row.canInstall && (starting || ownStatus === "failed")) {
          installs.set(row.entity_id, { ...startOf(row), by: "run" });
          took || (took = starting);
        }
      }
      this.tookOn || (this.tookOn = took);
      if (!this.running) {
        this.runEnded = void 0;
      }
    } else if (!queue && this.running) {
      this.runEnded = Date.now();
    }
    this.running = runOn;
    for (const [id, install] of installs) {
      const row = rows.get(id);
      const status = row ? statusOf(row, install, this.now) : void 0;
      if (!row || install.by === "run" && !install.queued && !this.running && status !== "done") {
        installs.delete(id);
        continue;
      }
      if (status === "done" && install.doneAt === void 0) {
        installs.set(id, { ...install, doneAt: this.now });
        continue;
      }
      const since = install.by === "run" ? this.running ? void 0 : Math.max(install.doneAt ?? 0, this.runEnded ?? 0) : install.doneAt;
      if (status === "done" && since !== void 0 && this.now - since > DONE_KEEP) {
        installs.delete(id);
      }
    }
    this.installs = installs;
    const ticking = this.running || [...installs.values()].some((i7) => i7.queued !== "failed" || i7.doneAt !== void 0) || [...rows.values()].some((r6) => r6.installing);
    if (ticking && this.timer === void 0) {
      this.timer = window.setInterval(() => this.now = Date.now(), 5e3);
    } else if (!ticking && this.timer !== void 0) {
      window.clearInterval(this.timer);
      this.timer = void 0;
    }
    const reporting = [...rows.values()].some((r6) => r6.reported !== void 0);
    if (reporting && this.minuteTimer === void 0) {
      this.minuteTimer = window.setInterval(() => this.now = Date.now(), 6e4);
    } else if (!reporting && this.minuteTimer !== void 0) {
      window.clearInterval(this.minuteTimer);
      this.minuteTimer = void 0;
    }
    const held = [...new Set(this.groupList.flatMap((g2) => g2.entities))];
    this.watched = [
      ...held,
      ...this.missing(),
      ...[script, scriptOf(this.config.refresh_action)].filter((id) => id !== void 0),
      ...this.config.queue_entity ? [this.config.queue_entity] : []
    ];
    this.watchedSiblings = held.flatMap((id) => this.siblingIds(hass, id));
  }
  /** The other entities of an entity's device, which tell whether the device is out of reach. */
  siblingIds(hass, entityId) {
    if (this.siblingsOf !== hass.entities) {
      this.siblings = /* @__PURE__ */ new Map();
      for (const entry of Object.values(hass.entities ?? {})) {
        if (entry?.device_id) {
          this.siblings.set(entry.device_id, [...this.siblings.get(entry.device_id) ?? [], entry.entity_id]);
        }
      }
      this.siblingsOf = hass.entities;
    }
    const device = hass.entities?.[entityId]?.device_id;
    return device ? (this.siblings.get(device) ?? []).filter((id) => id !== entityId) : [];
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const title = this.config.title ?? this.text("common.title");
    const all = new Map(this.groupList.flatMap((g2) => g2.rows.map((r6) => [r6.entity_id, r6])));
    if (this.groupList.every((g2) => g2.entities.length === 0)) {
      return this.renderProblem(title);
    }
    const shown = new Map([...all.values()].map((row) => [row.entity_id, this.shown(row)]));
    const active = [...shown.values()].filter((s5) => s5.status !== "pending" || s5.row.pending);
    const current = [...all.values()].filter(
      (r6) => !shown.get(r6.entity_id).row.pending && !r6.unreachable && !this.installs.has(r6.entity_id)
    );
    const unreachable = [...all.values()].filter((r6) => r6.unreachable && !this.installs.has(r6.entity_id));
    const line = this.config.layout === "line";
    if (active.length === 0) {
      return line ? this.quietLine(current.length, unreachable.length) : this.folded(title, current.length, unreachable.length);
    }
    const script = scriptOf(this.config.install_action);
    const runs = [...this.installs.values()].filter((i7) => i7.by === "run");
    const busy = active.some((s5) => s5.status === "running");
    let action = A;
    if (this.config.read_only) {
    } else if (this.running && script) {
      action = b2`<button class="action ghost" @click=${() => this.stop(script)}>
                <ha-icon icon="mdi:stop"></ha-icon><span class="look-line-label">${this.text("common.stop")}</span>
            </button>`;
    } else if (realAction(this.config.install_action) && active.some((s5) => s5.row.pending && s5.row.canInstall)) {
      const label = this.text("common.update_all");
      action = b2`<button
                class="action"
                title=${label}
                aria-label=${label}
                ?disabled=${busy}
                @click=${() => this.act(this.config.install_action)}
            >
                <ha-icon icon="mdi:update"></ha-icon><span class="look-line-label">${label}</span>
            </button>`;
    } else if (!this.running && !busy && this.clearable(active)) {
      const label = this.text("common.clear");
      action = b2`<button class="action" title=${label} aria-label=${label} @click=${this.clear}>
                <ha-icon icon="mdi:check"></ha-icon><span class="look-line-label">${label}</span>
            </button>`;
    }
    const status = this.statusLine(active, runs);
    const state = busy || this.running ? "running" : active.some((s5) => s5.status === "failed") ? "failed" : active.some((s5) => s5.row.pending && s5.row.kind !== "problem") ? "pending" : active.some((s5) => s5.row.pending) ? "problem" : "current";
    if (line) {
      return this.renderLine(state, b2`${this.refreshButton()}${action}`, this.lineParts(active, runs, unreachable.length));
    }
    const currentText = this.text("common.current_count", { n: current.length });
    return b2`
            <ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
                ${this.header(this.headerIcon(state), title, status, b2`${this.refreshButton()}${action}`)}
                ${this.running && runs.length > 0 ? this.progress(runs) : A}
                <div class="list look-scroll">
                    <div class="cols">${this.groupList.map((group) => this.waitingGroup(group, shown, busy))}</div>
                </div>
                ${current.length > 0 ? b2`<div class="switch">
                              <span class="switch-text" title=${currentText}>${currentText}</span>
                              ${this.toggleButton(this.open, this.toggleAll)}
                          </div>` : A}
            </ha-card>
        `;
  }
  /** Without an entity to show: that none is chosen yet, or that none was found, with the IDs of those listed. */
  renderProblem(title) {
    const line = this.config.layout === "line";
    const ids = listedEntities(this.config);
    const text = ids?.length === 0 ? problem("setup", this.text("common.add_entities"), { beside: line }) : problem("missing", this.text("common.no_entities"), { ids, beside: line });
    if (line) {
      return b2`<ha-card class="look-line">${text}</ha-card>`;
    }
    const icon = this.headerIcon();
    return b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()}>
            ${icon === A && this.untitled() ? A : b2`<div class="look-header hd">
                          ${icon}
                          <div class="look-title hd-title" title=${title}>${title}</div>
                      </div>`}
            ${text}
        </ha-card>`;
  }
  /** The line: the state's disc, the status in words in its colour, the rest after it, and the header's button. */
  renderLine(state, action, { main, parts }) {
    const classes = ["as-line", "look-line", `look-fit-${this.lineFit.rest}`, this.lineFit.label ? "" : "look-line-iconic"];
    return b2`<ha-card class=${classes.join(" ")}>
            ${this.headerIcon(state)}
            <span class="look-line-main line-tone ${state}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)} ${action}
        </ha-card>`;
  }
  /** The listed entities that weren't found, in every group. */
  missing() {
    return [...new Set(this.groupList.flatMap((group) => group.missing))];
  }
  /** How many listed entities weren't found, with their IDs in the info button's popup, after the group's name if given one. */
  missingLine(ids, classes = "missing", name) {
    if (ids.length === 0) {
      return A;
    }
    const count = this.text("common.missing_count", { n: ids.length });
    const words = name ? `${name} \xB7 ${count}` : count;
    return b2`<div class=${classes}>
            <ha-icon icon="mdi:help-circle-outline"></ha-icon>
            <span class="missing-text" title=${words}>${words}</span>
            ${idsInfo(ids)}
        </div>`;
  }
  /** The same on the line, which has no room for the button, so the IDs are its tooltip. */
  missingPart() {
    const ids = this.missing();
    return ids.length > 0 ? [
      {
        long: this.text("common.missing_count", { n: ids.length }),
        icon: "mdi:help-circle-outline",
        short: ids.length,
        title: ids.join(", ")
      }
    ] : [];
  }
  /** The line while nothing waits: all up to date, or what is out of reach, with how many there are. */
  quietLine(current, unreachable) {
    if (current + unreachable === 0) {
      return this.renderLine("current", this.refreshButton(), {
        main: this.text("common.all_current"),
        parts: this.missingPart()
      });
    }
    if (unreachable > 0) {
      return this.renderLine("unreachable", this.refreshButton(), {
        main: this.text("common.unreachable_count", { n: unreachable }),
        parts: [
          ...current > 0 ? [{ long: this.text("common.current_count", { n: current }), icon: "mdi:check", short: current }] : [],
          ...this.missingPart()
        ]
      });
    }
    const shared = this.sharedRow((row) => row.installed);
    const devices = this.text(current === 1 ? "line.devices_one" : "line.devices_other", { n: current });
    return this.renderLine("current", this.refreshButton(), {
      main: this.text("common.all_current"),
      parts: [
        { long: devices, icon: "mdi:devices", short: current },
        ...this.missingPart(),
        ...shared?.installed ? [{ long: `${shared.software} ${shared.installed}`, minor: true }] : []
      ]
    });
  }
  /**
   * What the line says while something waits, as the status line does: what is being updated and how far the run is,
   * what failed and what still waits, or what waits, with the version they all go to and what is out of reach.
   */
  lineParts(active, runs, unreachable) {
    const names = (status) => active.filter((s5) => s5.status === status).map((s5) => s5.row.name).join(", ");
    const pending = active.filter((s5) => s5.row.pending && s5.row.kind !== "problem").length;
    const problems = active.filter((s5) => s5.row.pending && s5.row.kind === "problem").length;
    const away = unreachable > 0 ? [
      {
        long: this.text("common.unreachable_count", { n: unreachable }),
        icon: "mdi:lan-disconnect",
        short: unreachable,
        tone: "warns"
      }
    ] : [];
    away.push(...this.missingPart());
    const progress = this.running && runs.length > 0 ? [{ long: this.runAt(runs) }] : [];
    if (names("running")) {
      return { main: this.text("common.updating", { name: names("running") }), parts: progress };
    }
    if (this.running) {
      return { main: this.text("common.update_all_running"), parts: progress };
    }
    const waiting = pending > 0 ? [{ long: this.text("line.pending", { n: pending }), icon: "mdi:arrow-up", short: pending }] : [];
    const attention = problems > 0 ? [{ long: this.text("common.attention_count", { n: problems }), icon: "mdi:alert-outline", short: problems }] : [];
    if (names("failed")) {
      return { main: this.text("common.failed", { name: names("failed") }), parts: [...waiting, ...attention, ...away] };
    }
    if (pending === 0 && problems === 0) {
      return { main: this.text("common.all_updated"), parts: away };
    }
    const pendingRows = active.filter((s5) => s5.row.pending && s5.row.kind === "update").map((s5) => s5.row);
    const target = pendingRows.length > 1 && pendingRows.every((r6) => r6.softwareKey === pendingRows[0].softwareKey && r6.latest === pendingRows[0].latest) ? pendingRows[0] : void 0;
    const version = target?.latest ? [{ long: `${target.software} ${target.latest}`, minor: true }] : [];
    return pending > 0 ? { main: this.text("line.pending", { n: pending }), parts: [...attention, ...version, ...away] } : { main: attention[0].long, parts: away };
  }
  /** The one row whose software every reachable update entity shares, at the same version as `version` reads it. */
  sharedRow(version) {
    const rows = [...new Map(this.groupList.flatMap((group) => group.rows).map((row) => [row.entity_id, row])).values()];
    const updating = rows.filter((row) => row.kind === "update" && !row.unreachable);
    return updating.length > 1 && updating.every((row) => row.softwareKey === updating[0].softwareKey && version(row) === version(updating[0])) ? updating[0] : void 0;
  }
  /** Measures the line, as `measureLine()` says. */
  fitLine() {
    const fit = measureLine(this.renderRoot, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
      this.lineFit = fit;
    }
  }
  /** The header's button that checks for updates, whose icon turns while the script it runs is on. */
  refreshButton() {
    const action = realAction(this.config.refresh_action);
    if (!action || this.config.read_only) {
      return A;
    }
    const script = scriptOf(action);
    const checking = !!script && this.hass.states[script]?.state === "on";
    const label = this.text(checking ? "common.refreshing" : "common.refresh");
    return b2`<button class="refresh" title=${label} aria-label=${label} ?disabled=${checking} @click=${() => this.act(action)}>
            <ha-icon class=${checking ? "spin" : ""} icon="mdi:refresh"></ha-icon>
        </button>`;
  }
  /** A Show or Hide button for what opens under it. A read-only card has none, as nobody taps it. */
  toggleButton(open, toggle) {
    if (this.config.read_only) {
      return A;
    }
    return b2`<button class="show" aria-expanded=${open ? "true" : "false"} @click=${toggle}>
            ${this.text(open ? "common.hide" : "common.show")}
        </button>`;
  }
  /**
   * The icon before the title, which tells at a glance what the status line under it says: its picture unless the user
   * has chosen one, and its colour unless the user has turned it off.
   */
  headerIcon(state) {
    const { icon, icon_color: color } = this.config;
    const custom = iconModeOf(this.config) === "custom";
    if (custom && !icon) {
      return A;
    }
    const picture = custom ? icon : state ? HEADER_ICONS[state] : STATELESS_ICON;
    return b2`<span class="look-disc hd-icon ${color === false ? "" : state ?? ""}"
            ><ha-icon class=${!custom && state === "running" ? "spin" : ""} icon=${picture}></ha-icon
        ></span>`;
  }
  /**
   * While nothing waits: the header with a check, or with a sign while a device is out of reach, and as `when_quiet`
   * says a row for each group, which opens to its rows, or one line of those up to date that opens to them all, with
   * tiles of what there is over it or without. With no rows at all, as when the groups hold only problem sensors that
   * are off, there is only the header.
   */
  folded(title, current, unreachable) {
    const status = unreachable > 0 ? this.text("common.current_unreachable", { n: unreachable }) : this.text("common.all_current");
    const icon = this.headerIcon(unreachable > 0 ? "unreachable" : "current");
    const header = this.header(icon, title, status, this.refreshButton());
    const card = (content) => b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>${header}${content}</ha-card>`;
    if (current + unreachable === 0) {
      return card(this.missingLine(this.missing()));
    }
    const mode = this.config.when_quiet ?? WHEN_QUIET[0];
    if (mode === "groups") {
      return card(
        b2`<div class="list look-scroll">
                    <div class="cols">${this.quietGroups().map((group) => this.quietRow(group))}</div>
                </div>`
      );
    }
    const count = current > 0 ? this.text("common.current_count", { n: current }) : this.text("common.unreachable_count", { n: unreachable });
    return card(
      b2`${mode === "tiles" ? this.tiles() : A}
                <div class="switch quiet">
                    <span class="switch-text" title=${count}>${count}</span>
                    ${this.toggleButton(this.open, this.toggleAll)}
                </div>
                ${this.missingLine(this.missing())}
                <div class="list look-scroll">
                    ${this.fold(this.open, b2`<div class="cols">${this.groupList.map((group) => this.quietGroup(group))}</div>`)}
                </div>`
    );
  }
  /**
   * What there is, while nothing waits: the devices, the groups, how many are out of reach, and the version every
   * device that updates is on, when they all run the same software on the same one.
   */
  tiles() {
    const rows = [...new Map(this.groupList.flatMap((group) => group.rows).map((row) => [row.entity_id, row])).values()];
    const groups = this.groupList.filter((group) => group.rows.length > 0).length;
    const away = rows.filter((row) => row.unreachable).length;
    const shared = this.sharedRow((row) => row.installed);
    const tile = (value, name, warns = false) => b2`<div class="tile ${warns ? "warns" : ""}">
                <div class="tile-name" title=${name}>${name}</div>
                <div class="tile-value" title=${value}>${value}</div>
            </div>`;
    return b2`<div class="tiles">
            ${tile(rows.length, this.text("tile.devices"))} ${tile(groups, this.text("tile.groups"))}
            ${tile(away, this.text("tile.unreachable"), away > 0)} ${shared?.installed ? tile(shared.installed, shared.software) : A}
        </div>`;
  }
  /** The groups with rows, those with a name first. The ones without share one row, where a device two of them hold counts once. */
  quietGroups() {
    const groups = this.groupList.filter((group) => group.rows.length > 0 || group.missing.length > 0);
    const unnamed = groups.filter((group) => !group.name);
    const rows = [...new Map(unnamed.flatMap((group) => group.rows).map((row) => [row.entity_id, row])).values()];
    const missing = [...new Set(unnamed.flatMap((group) => group.missing))];
    return [...groups.filter((group) => group.name), ...unnamed.length > 0 ? [{ ...unnamed[0], rows, missing }] : []];
  }
  /**
   * A group's row while nothing waits: its name, how many are out of reach and up to date, and under it a line for
   * each row that tells when it last reported and one for the entities not found. It opens to the group's rows, between its
   * row and those lines. A group without a name is named by its count, and one with nothing found is only its last line.
   */
  quietRow(group) {
    if (group.rows.length === 0) {
      return b2`<div class="group">${this.missingLine(group.missing, "missing", group.name)}</div>`;
    }
    const unreachable = group.rows.filter((r6) => r6.unreachable);
    const current = group.rows.filter((r6) => !r6.unreachable);
    const currentText = current.length > 0 ? this.text("common.current_count", { n: current.length }) : "";
    const awayText = unreachable.length > 0 ? this.text("common.unreachable_count", { n: unreachable.length }) : "";
    const name = group.name || currentText || awayText;
    const key = `${group.key}\0quiet`;
    const isOpen = this.opened.has(key);
    return b2`<div class="group">
            <button class="sum quiet-sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info"><span class="name" title=${name}>${name}</span></span>
                <span class="end">
                    ${awayText && awayText !== name ? b2`<span class="away">${awayText}</span>` : A}
                    ${currentText && currentText !== name ? b2`<span class="tally">${currentText}</span>` : A}
                    <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
                </span>
            </button>
            ${this.fold(
      isOpen,
      b2`<div class="panel">
                    ${current.length > 0 ? b2`<div class="grp-body">${keyed(current, (r6) => this.currentRow(r6))}</div>` : A}
                    ${this.unreachableLine(group, unreachable)}
                </div>`
    )}
            ${group.rows.filter((row) => row.reported !== void 0).map((row) => {
      const line = this.reportLine(row);
      return b2`<div class="report" title=${line}>${line}</div>`;
    })}
            ${this.missingLine(group.missing)}
        </div>`;
  }
  /** For a row that tells it: when it last reported, and whether it is out of reach. */
  reportLine(row) {
    return [
      row.name,
      row.unreachable ? this.text("status.unreachable") : "",
      this.text("common.reported", { time: this.ago(row.reported) })
    ].filter(Boolean).join(" \xB7 ");
  }
  /** How long ago a moment was, in minutes, hours or days, in the viewer's language. */
  ago(time) {
    const minutes = Math.max(0, Math.floor((this.now - time) / 6e4));
    const language = this.language();
    let format = relativeFormats.get(language);
    if (!format) {
      format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
      relativeFormats.set(language, format);
    }
    if (minutes < 60) {
      return format.format(-minutes, "minute");
    }
    return minutes < 48 * 60 ? format.format(-Math.floor(minutes / 60), "hour") : format.format(-Math.floor(minutes / 1440), "day");
  }
  /** A group while nothing waits: its rows up to date, then its line of those out of reach. */
  quietGroup(group) {
    const current = group.rows.filter((r6) => !r6.unreachable);
    const unreachable = group.rows.filter((r6) => r6.unreachable);
    if (group.rows.length === 0) {
      return A;
    }
    return b2`<div class="group">
            <div class=${group.name ? "panel" : "plain"}>
                ${group.name ? b2`<div class="grp-h"><span class="grp-name" title=${group.name}>${group.name}</span><span class="count">${current.length}</span></div>` : A}
                ${current.length > 0 ? b2`<div class="grp-body">${keyed(current, (r6) => this.currentRow(r6))}</div>` : A}
                ${this.unreachableLine(group, unreachable)}
            </div>
        </div>`;
  }
  /** A group while updates wait: its bunches and single rows, its line of those out of reach, and when opened, the rest. */
  waitingGroup(group, shown, busy) {
    const mine = group.rows.map((r6) => shown.get(r6.entity_id));
    const active = mine.filter((s5) => s5.status !== "pending" || s5.row.pending);
    const unreachable = group.rows.filter((r6) => r6.unreachable && !this.installs.has(r6.entity_id));
    const current = mine.filter((s5) => !active.includes(s5) && !s5.row.unreachable).map((s5) => s5.row);
    const rest = b2`<div class="grp-body">${keyed(current, (r6) => this.currentRow(r6))}</div>`;
    const header = group.name ? b2`<div class="grp-h">
                  <span class="grp-name" title=${group.name}>${group.name}</span
                  >${active.length > 0 ? b2`<span class="count">${active.length}</span>` : A}
              </div>` : A;
    const quiet = active.length === 0 && unreachable.length === 0 && group.missing.length === 0;
    if (quiet && current.length === 0) {
      return A;
    }
    const { bunches, singles } = bunchesOf(active.map((s5) => s5.row));
    const byId = new Map(active.map((s5) => [s5.row.entity_id, s5]));
    return this.fold(
      !quiet || this.open,
      b2`<div class="group">
                <div class=${group.name ? "panel" : "plain"}>
                    ${header}
                    ${c4(
        bunches,
        (bunch) => bunch.key,
        (bunch) => this.bunch(group, bunch, byId, busy)
      )}
                    ${singles.length > 0 ? b2`<div class="grp-body">${keyed(singles, (r6) => this.waitingRow(byId.get(r6.entity_id), busy))}</div>` : A}
                    ${current.length > 0 ? this.fold(quiet || this.open, rest) : A} ${this.missingLine(group.missing, "off-line")}
                    ${this.unreachableLine(group, unreachable)}
                </div>
            </div>`
    );
  }
  bunch(group, bunch, byId, busy) {
    const key = `${group.key}\0${bunch.key}`;
    const isOpen = this.opened.has(key);
    const statuses = bunch.rows.map((r6) => byId.get(r6.entity_id).status);
    const runs = bunch.rows.map((r6) => byId.get(r6.entity_id)).filter((s5) => s5.install?.by === "run");
    let pill = A;
    if (this.running && runs.length > 0) {
      const done = runs.filter((s5) => s5.status === "done").length;
      const installing = runs.some((s5) => s5.status === "running");
      const at = Math.min(
        runs.length,
        runs.filter((s5) => s5.status === "done" || s5.status === "failed").length + (installing ? 1 : 0)
      );
      const kind = statuses.includes("running") ? "running" : done === runs.length ? "done" : "off";
      pill = b2`<span class="pill ${kind}">
                ${statuses.includes("running") ? b2`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : A}${at}/${runs.length}
            </span>`;
    } else if (statuses.includes("running")) {
      pill = this.pill("running");
    } else if (statuses.includes("failed")) {
      pill = this.pill("failed");
    }
    return b2`
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info">
                    <span class="name">${bunch.software}<span class="count">${bunch.rows.length}</span></span>
                    ${this.versions(bunch.from, bunch.latest)}
                </span>
                <span class="end"
                    >${pill}<span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span
                ></span>
            </button>
            ${this.fold(isOpen, b2`<div class="grp-body kids">${keyed(bunch.rows, (r6) => this.waitingRow(byId.get(r6.entity_id), busy))}</div>`)}
        `;
  }
  waitingRow(shown, busy) {
    const { row, status, install } = shown;
    if (row.kind === "count") {
      return this.countRow(row);
    }
    if (row.kind === "problem") {
      return this.problemRow(row);
    }
    const offerInstall = !this.config.read_only && row.canInstall && !row.unreachable && !this.running && (status === "pending" || status === "failed");
    const label = this.text("common.install", { name: row.name });
    let end = A;
    if (offerInstall) {
      end = b2`<button
                class="install"
                ?disabled=${busy}
                title=${label}
                aria-label=${label}
                @click=${(e6) => this.install(e6, row)}
            >
                <ha-icon icon="mdi:arrow-up"></ha-icon>
            </button>`;
    } else if (status === "running" || status === "done" || status === "failed") {
      end = this.pill(status);
    }
    return b2`
            <div
                class="row ${status === "waiting" ? "muted" : ""}"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(row.entity_id)}
                @keydown=${this.onKey(row.entity_id)}
            >
                <div class="info">
                    <div class="name">${row.name}</div>
                    ${this.versions(row.installed, row.latest, row.old)}
                </div>
                ${end === A ? A : b2`<div class="end">${end}</div>`}
            </div>
            ${status === "failed" ? b2`<div class="errline">${install?.error || this.text("common.not_installed", { version: row.installed })}</div>` : A}
        `;
  }
  /**
   * A sensor counting waiting updates, with its count. One with a list opens to it, as a bunch opens to its rows, and
   * one without opens its entity.
   */
  countRow(row) {
    const items = row.items ?? [];
    if (items.length === 0) {
      return b2`<div
                class="row"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(row.entity_id)}
                @keydown=${this.onKey(row.entity_id)}
            >
                <div class="info">
                    <div class="name">${row.name}</div>
                    ${this.quantity(row)}
                </div>
            </div>`;
    }
    const key = `list\0${row.entity_id}`;
    const isOpen = this.opened.has(key);
    return b2`
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info"><span class="name">${row.name}</span>${this.quantity(row)}</span>
                <span class="end"
                    ><span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span
                ></span>
            </button>
            ${this.fold(isOpen, b2`<div class="grp-body kids">${items.map((item) => b2`<div class="item">${item}</div>`)}</div>`)}
        `;
  }
  /** A problem sensor that is on, with what its list says the problem is. */
  problemRow(row) {
    const items = row.items ?? [];
    return b2`
            <div class="row" role="button" tabindex="0" @click=${() => this.moreInfo(row.entity_id)} @keydown=${this.onKey(row.entity_id)}>
                <div class="info"><div class="name">${row.name}</div></div>
                <div class="end"><ha-icon class="alert" icon="mdi:alert-circle-outline"></ha-icon></div>
            </div>
            ${items.length > 0 ? b2`<div class="noteline">${items.map((item) => b2`<div>${item}</div>`)}</div>` : A}
        `;
  }
  quantity(row) {
    return b2`<span class="ver qty ${row.old ? "old" : ""}">${row.quantity}</span>`;
  }
  currentRow(row) {
    return b2`<div
            class="row sib muted"
            role="button"
            tabindex="0"
            @click=${() => this.moreInfo(row.entity_id)}
            @keydown=${this.onKey(row.entity_id)}
        >
            <div class="info"><div class="name">${row.name}</div></div>
            <div class="end"><span class="ver">${row.kind === "count" ? row.quantity : row.installed}</span></div>
        </div>`;
  }
  /**
   * A group's devices out of reach: a muted line at the group's end, set apart by a rule, that opens to them. Their
   * versions may be unknown while they're away.
   */
  unreachableLine(group, rows) {
    if (rows.length === 0) {
      return A;
    }
    const key = `${group.key}\0unreachable`;
    const isOpen = this.opened.has(key);
    return b2`
            <div class="off-line">
                <ha-icon icon="mdi:lan-disconnect"></ha-icon>
                <span class="grow">${this.text("common.unreachable_count", { n: rows.length })}</span>
                ${this.toggleButton(isOpen, () => this.toggle(key))}
            </div>
            ${this.fold(
      isOpen,
      b2`<div class="grp-body muted">
                    ${keyed(
        rows,
        (row) => b2`<div
                                class="row sib"
                                role="button"
                                tabindex="0"
                                @click=${() => this.moreInfo(row.entity_id)}
                                @keydown=${this.onKey(row.entity_id)}
                            >
                                <div class="info">
                                    <div class="name">${row.name}</div>
                                    ${row.latest && row.latest !== row.installed ? this.versions(row.installed, row.latest) : A}
                                </div>
                                <div class="end"><span class="off-state">${this.text("status.unreachable")}</span></div>
                            </div>`
      )}
                </div>`
    )}
        `;
  }
  /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
  fold(isOpen, content) {
    return b2`<div class="fold ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
  }
  versions(from, to, old = false) {
    return b2`<span class="ver ${old ? "old" : ""}"
            >${from ? b2`<span class="old"
                          >${from} <span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span></span
                      > ` : b2`<span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span>&nbsp;`}<span class="new">${to}</span></span
        >`;
  }
  pill(status) {
    return b2`<span class="pill ${status}">
            ${status === "running" ? b2`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : A}${this.text(`status.${status}`)}
        </span>`;
  }
  /** One line under the title: what is installing, what failed, or how much is waiting. */
  statusLine(active, runs) {
    const names = (status) => active.filter((s5) => s5.status === status).map((s5) => s5.row.name).join(", ");
    const progress = this.running && runs.length > 0 ? this.runAt(runs) : "";
    if (names("running")) {
      return [this.text("common.updating", { name: names("running") }), progress].filter(Boolean).join(" \xB7 ");
    }
    if (this.running) {
      return [this.text("common.update_all_running"), progress].filter(Boolean).join(" \xB7 ");
    }
    if (names("failed")) {
      return this.text("common.failed", { name: names("failed") });
    }
    const pending = active.filter((s5) => s5.row.pending && s5.row.kind !== "problem").length;
    const problems = active.filter((s5) => s5.row.pending && s5.row.kind === "problem").length;
    const parts = [
      pending > 0 ? this.text("common.pending_count", { n: pending }) : "",
      problems > 0 ? this.text("common.attention_count", { n: problems }) : ""
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(" \xB7 ") : this.text("common.all_updated");
  }
  /** Whether one of the run's rows is installing now: the queue sensor's word, or the entity's own without one. */
  runInstalling(runs) {
    if (runs.some((i7) => i7.queued)) {
      return runs.some((i7) => i7.doneAt === void 0 && i7.queued === "running");
    }
    return [...this.installs.entries()].some(
      ([id, i7]) => i7.by === "run" && i7.doneAt === void 0 && this.hass?.states[id]?.attributes.in_progress
    );
  }
  /** Where the run is, as its bar shows it: the rows it is past, and the one installing now. */
  runAt(runs) {
    const at = Math.min(runs.length, handled(runs) + (this.runInstalling(runs) ? 1 : 0));
    return this.text("common.progress", { at, n: runs.length });
  }
  /** A thin bar with a segment per row of the run, coloured by how it is going. */
  progress(runs) {
    if (runs.some((i7) => i7.queued)) {
      return b2`<div class="bar" role="presentation">
                ${runs.map((i7) => b2`<span class="seg ${i7.doneAt !== void 0 ? "done" : i7.queued}"></span>`)}
            </div>`;
    }
    const done = runs.filter((i7) => i7.doneAt !== void 0).length;
    const running = this.runInstalling(runs);
    return b2`<div class="bar" role="presentation">
            ${runs.map((_2, index) => b2`<span class="seg ${index < done ? "done" : index === done && running ? "running" : ""}"></span>`)}
        </div>`;
  }
  /**
   * A row as shown, with how its install goes. A finished one reads from the version it moved from to the one it has.
   * One the card follows that has no versions while it is away reads as it did when its install started, so it stays
   * in its bunch too.
   */
  shown(row) {
    const install = this.installs.get(row.entity_id);
    const status = statusOf(row, install, this.now);
    if (!install) {
      return { row, status };
    }
    const away = !row.latest;
    const base = away ? { ...row, software: install.software, softwareKey: install.softwareKey } : row;
    if (status === "done") {
      return { row: { ...base, installed: install.from, latest: away ? install.to : row.installed }, status, install };
    }
    return { row: away ? { ...base, installed: install.from, latest: install.to } : row, status, install };
  }
  toggle(key) {
    const opened = new Set(this.opened);
    if (!opened.delete(key)) {
      opened.add(key);
    }
    this.opened = opened;
    this.slide();
  }
  async install(event, row) {
    event.stopPropagation();
    if (!this.hass) {
      return;
    }
    this.installs = new Map(this.installs).set(row.entity_id, { ...startOf(row), by: "row" });
    this.now = Date.now();
    let error;
    try {
      await this.hass.callService("update", "install", {}, { entity_id: row.entity_id });
    } catch (e6) {
      error = e6 instanceof Error ? e6.message : String(e6?.message ?? e6);
    }
    const install = this.installs.get(row.entity_id);
    if (install?.by === "row") {
      this.installs = new Map(this.installs).set(row.entity_id, { ...install, settled: Date.now(), error });
    }
  }
  /** Runs a configured action the way the dashboard runs any card's, confirmation and all. */
  act(action) {
    this.dispatchEvent(
      new CustomEvent("hass-action", { detail: { config: { tap_action: action }, action: "tap" }, bubbles: true, composed: true })
    );
  }
  /** Whether finished or failed rows are on show that can be put away. Those of a queue sensor need an action that empties it. */
  clearable(active) {
    const ended = active.filter((s5) => s5.status === "done" || s5.status === "failed");
    return ended.length > 0 && (!ended.some((s5) => s5.install?.queued) || !!realAction(this.config.clear_action));
  }
  stop(script) {
    this.act({
      action: "perform-action",
      perform_action: "script.turn_off",
      target: { entity_id: script },
      confirmation: { text: this.text("common.stop_confirm") }
    });
  }
  onKey(entityId) {
    return (event) => {
      if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        this.moreInfo(entityId);
      }
    };
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  text(key, values = {}) {
    return translate(this.language(), key).replace(
      /\{(\w+)\}/g,
      (match, name) => name in values ? String(values[name]) : match
    );
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookLine,
      lookMessage,
      lookScroll,
      i`
                /* A column held to its rows: the header and the bottom line stay put and the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --uc-info: var(--info-color, #039be5);
                    --uc-neutral: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    /* How far a row's hover reaches past its text. */
                    --uc-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px. A hover still reaches 4 px. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --uc-tint: 4px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's hover. */
                .narrow .list {
                    --look-before-bar: 5px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    text-align: left;
                    cursor: pointer;
                }

                button:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                .action:focus-visible,
                .refresh:focus-visible,
                .show:focus-visible,
                .install:focus-visible {
                    outline-offset: 1px;
                }

                /* The disc before the title takes the colour of the card's state. Green is for nothing to do. */
                :is(.hd-icon, .line-tone).current {
                    --look-state: var(--success-color, #43a047);
                }

                :is(.hd-icon, .line-tone):is(.pending, .running) {
                    --look-state: var(--uc-info);
                }

                :is(.hd-icon, .line-tone):is(.unreachable, .problem) {
                    --look-state: var(--warning-color, #ffa600);
                }

                :is(.hd-icon, .line-tone).failed {
                    --look-state: var(--error-color, #db4437);
                }

                /* The line says the card's status in the state's colour, as the disc beside it. Not named line, which
                   when_quiet's line already is. */
                .line-tone {
                    color: var(--look-state);
                }

                .as-line .warns {
                    color: var(--warning-color, #ffa600);
                }

                /* On a narrow line the button is its icon, as the header's on a tight card. */
                .look-line-iconic .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .look-line-iconic .action ha-icon {
                    display: inline-flex;
                }

                /* With no title, the status line takes its place beside the icon, at its own size. */
                .hd-title.hd-status {
                    font-size: 12px;
                    line-height: 16px;
                }

                /* The texts above the list and the line under it keep to one line, cut short with their text as a tooltip. */
                .hd-sub,
                .grp-name,
                .switch-text {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* The card's one call to action, so it looks like one on any theme. */
                .action {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    border-radius: 999px;
                    padding: 5px 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .action ha-icon {
                    display: none;
                }

                /* Stopping the run: the error colour says that it ends something. */
                .action.ghost {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .action.ghost ha-icon {
                    display: inline-flex;
                }

                .action:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                .refresh {
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                .refresh ha-icon {
                    display: inline-flex;
                }

                .refresh:disabled {
                    cursor: default;
                }

                .bar {
                    flex: none;
                    display: flex;
                    gap: 3px;
                    margin-top: 8px;
                }

                .seg {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background-color: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .seg.running {
                    background-color: color-mix(in srgb, var(--uc-info) 60%, transparent);
                }

                .seg.done {
                    background-color: var(--success-color, #43a047);
                }

                .seg.failed {
                    background-color: var(--error-color, #db4437);
                }

                /*
                 * The room above it is a margin, so the scrollbar starts where the first row does. A row's hover reaches
                 * past its text at both ends: the list makes room for it at its start, and at its end it is the room the
                 * scrollbar leaves.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 10px;
                    margin-inline-start: calc(-1 * var(--uc-tint));
                    padding-inline-start: var(--uc-tint);
                }

                /*
                 * The scrollbar starts and ends where the list's content does: at a panel's edge, and otherwise at the
                 * text of the first and last rows, whose paddings the track leaves out.
                 */
                .list::-webkit-scrollbar-track {
                    margin-block: 4px;
                }

                .list:has(.quiet-sum)::-webkit-scrollbar-track {
                    margin-block: 13px;
                }

                .list:has(.group:last-child > :is(.report, .missing, .fold.open):last-child)::-webkit-scrollbar-track {
                    margin-bottom: 8px;
                }

                .list:has(.grp-h)::-webkit-scrollbar-track {
                    margin-block: 0;
                }

                /* Following its content, the list is as tall as its rows, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--uc-list);
                }

                /* The list's end keeps off the line under it. */
                .list + .switch {
                    margin-top: 8px;
                }

                /* Following its content, the line under the list is at the card's end, whatever a whole row leaves over. */
                .follows > .list:not(:last-child) {
                    margin-bottom: 8px;
                }

                .follows > .list + .switch {
                    margin-top: auto;
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /* It clips what slides, so it reaches as far as a row's hover does. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin: 0 calc(-1 * var(--uc-tint));
                    padding: 0 var(--uc-tint);
                }

                /* Side by side when there is room, each group laid out by its own width. */
                .group {
                    container-type: inline-size;
                    min-width: 0;
                }

                /* From 700 px of card, less its padding and border. */
                @container (min-width: 666px) {
                    .cols {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        column-gap: 16px;
                        align-items: start;
                    }

                    /* A group with nothing waiting, while shut, leaves its column to those that have something. */
                    .cols > .fold:not(.open) {
                        order: 1;
                    }
                }

                .grp-h {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 0 7px;
                    font-size: 14px;
                    line-height: 18px;
                    font-weight: 600;
                }

                /*
                 * Where a group has a heading, the groups are 10 px apart. Each has the room above it and the list takes
                 * the first one's back, so a column's first group is at the list's top wherever it is among them.
                 */
                .cols:has(.grp-h) {
                    margin-top: -10px;
                }

                .cols:has(.grp-h) > .fold > .fold-in > .group,
                .cols:has(.grp-h) > .group {
                    margin-top: 10px;
                }

                .grp-h .count {
                    margin-left: 0;
                    font-weight: 400;
                }

                /*
                 * A named group is a panel, its name the first line, so what belongs to the group is plain to see. A lit
                 * row keeps at least 4 px off its every side, and the name has as much room under it as above.
                 */
                .panel {
                    padding: 4px calc(var(--uc-tint) + 4px) 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                /*
                 * A rule above each row and bunch but a panel's first, which is under the panel's edge or its heading. It
                 * is a line of its own, as wide as the row's text, as one drawn by the row would bend with its corners.
                 */
                .panel .row:not(.sib),
                .panel .sum,
                .group + .group > .quiet-sum {
                    position: relative;
                }

                .panel .row:not(.sib)::before,
                .panel .sum::before,
                .group + .group > .quiet-sum::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--uc-tint);
                    right: var(--uc-tint);
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                .panel > .sum:first-child::before,
                .panel > .grp-h + .sum::before,
                .panel > :is(.grp-body:first-child, .grp-h + .grp-body) > .row:first-child::before {
                    content: none;
                }

                /* What a bunch or a count opens to is a level under it. */
                .kids {
                    padding-left: 16px;
                }

                .row,
                .sum {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: calc(100% + 2 * var(--uc-tint));
                    box-sizing: border-box;
                    margin: 0 calc(-1 * var(--uc-tint));
                    /* A pixel more above than under, as the lit area is: what the row holds is in the lit area's middle. */
                    padding: 3px var(--uc-tint) 2px;
                    border-radius: 8px;
                    min-height: 40px;
                    cursor: pointer;
                }

                /*
                 * What lights on hover is drawn inside the row and reaches 4 px past the row's text at both ends, which
                 * keeps it off the scrollbar. It is 2 px off the rule above the row and the one under it.
                 */
                .row {
                    position: relative;
                    /* Keeps the lit area behind the row's own content and in front of what is behind the row. */
                    isolation: isolate;
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 3px calc(var(--uc-tint) - 4px) 2px;
                    z-index: -1;
                    border-radius: 8px;
                }

                .sum {
                    min-height: 44px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* Points right while its fold is shut and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sum[aria-expanded="true"] .chev {
                    transform: rotate(90deg);
                }

                .info {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: block;
                }

                /* Names and versions wrap rather than being cut. */
                .name,
                .ver {
                    display: block;
                    line-height: 1.3;
                    overflow-wrap: anywhere;
                }

                .name {
                    font-size: 14px;
                }

                .ver {
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .ver .new {
                    color: var(--primary-color);
                    font-weight: 500;
                }

                /*
                 * The old version with its arrow and the new one each break inside only when wider than the line, so a version
                 * that doesn't fit on one line has the new one whole on a line of its own.
                 */
                .ver .old,
                .ver .new {
                    display: inline-block;
                    max-width: 100%;
                }

                /*
                 * The monospace font's arrow is a small dash low on the line, so an icon centred on the digits is drawn in its
                 * place. The arrow stays as text, for reading aloud and copying. Clipped, the box's baseline is its bottom
                 * edge, which puts the icon's middle on the digits' middle. The box is as wide as the arrow's own 9.3 px, so the
                 * line is hardly longer than with the font's arrow.
                 */
                .ver .arrow {
                    display: inline-block;
                    overflow: hidden;
                    width: 10px;
                    height: 14px;
                    vertical-align: -2.5px;
                    font-size: 0;
                    --mdc-icon-size: 14px;
                }

                .ver .arrow ha-icon {
                    display: block;
                    margin-left: -2px;
                }

                .end {
                    flex: none;
                    max-width: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 6px;
                    color: var(--secondary-text-color);
                }

                /* A group's row while nothing waits: its counts are at its end, and go under its name where they don't fit beside it. */
                .quiet-sum {
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .quiet-sum .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .quiet-sum .end {
                    max-width: 100%;
                    margin-left: auto;
                    flex-wrap: wrap;
                    gap: 0 8px;
                    font-size: 12px;
                    white-space: nowrap;
                }

                .away {
                    color: var(--warning-color, #ffa600);
                }

                /* An opened group's panel keeps off the rule of the group after it. */
                .quiet-sum ~ .fold .panel {
                    margin-bottom: 8px;
                }

                .report {
                    font-size: 12px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .missing {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                }

                :is(.missing, .off-line) > ha-icon {
                    flex: none;
                    display: flex;
                }

                .missing-text {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .off-line > .look-ids-button {
                    margin-inline-start: -4px;
                }

                ha-card > .missing {
                    margin-top: 8px;
                }

                .group > .missing:first-child {
                    padding-top: 6px;
                }

                :is(.report, .missing):last-child {
                    margin-bottom: 6px;
                }

                .muted {
                    opacity: 0.62;
                }

                .count {
                    display: inline-block;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    background: var(--uc-neutral);
                    border-radius: 999px;
                    padding: 0 8px;
                    margin-left: 6px;
                    white-space: nowrap;
                }

                /* Out by 2 px, which leaves its 28 px hover disc 4 px from the lit row's end, as the text is from its start. */
                .install {
                    margin-right: -2px;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    display: grid;
                    place-items: center;
                    --mdc-icon-size: 20px;
                }

                .install:disabled {
                    opacity: 0.35;
                    cursor: default;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    font-size: 12px;
                    line-height: 18px;
                    border-radius: 999px;
                    padding: 0 8px;
                    white-space: nowrap;
                    --mdc-icon-size: 12px;
                }

                .pill.running {
                    background: color-mix(in srgb, var(--uc-info) 15%, transparent);
                    color: var(--uc-info);
                }

                .pill.done {
                    background: color-mix(in srgb, var(--success-color, #43a047) 15%, transparent);
                    color: var(--success-color, #43a047);
                }

                .pill.failed {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }

                .pill.off {
                    background: var(--uc-neutral);
                    color: var(--secondary-text-color);
                }

                .spin {
                    animation: spin 1.4s linear infinite;
                }

                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* A notice belongs to the row above it: it keeps off that row's hover and is as wide as it. */
                .errline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
                }

                /* A count reads as a quantity rather than a version. */
                .ver.qty {
                    font-family: inherit;
                }

                /* The oldest update has waited too long. */
                .ver.old,
                .ver.old .new {
                    color: var(--warning-color, #ffa600);
                }

                /* A line of a count's list, such as a package with its version. */
                .item {
                    padding: 1px 12px;
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    line-height: 1.5;
                    color: var(--secondary-text-color);
                    overflow-wrap: anywhere;
                }

                .grp-body .item:last-child {
                    padding-bottom: 6px;
                }

                .alert {
                    color: var(--warning-color, #ffa600);
                    --mdc-icon-size: 20px;
                }

                .noteline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
                    overflow-wrap: anywhere;
                }

                .row.sib {
                    min-height: 26px;
                    padding-top: 1px;
                    padding-bottom: 1px;
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .row.sib .name {
                    font-size: 13px;
                }

                .row.sib .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .row.sib .end {
                    margin-left: auto;
                    max-width: 100%;
                }

                /*
                 * A rule above it keeps it apart from the rows before it. With the panel's 2 px, it has as much room under it
                 * as above it.
                 */
                .off-line {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    margin-top: 6px;
                    padding: 8px 0 6px;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                }

                /* The unreachable ones after those not found share the rule over both. */
                .off-line + .off-line {
                    margin-top: 0;
                    padding-top: 0;
                    border-top: 0;
                }

                .off-state {
                    font-size: 12px;
                    white-space: nowrap;
                }

                .grow {
                    flex: 1 1 auto;
                }

                .switch {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    padding-top: 9px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                /* Tiles as in the look rules: two to a row, each a name over its value. */
                .tiles {
                    flex: none;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 8px;
                    margin-top: 10px;
                }

                .tile {
                    min-width: 0;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .tile-name,
                .tile-value {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .tile-name {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .tile-value {
                    font-size: 24px;
                    line-height: 30px;
                }

                .tile.warns .tile-value {
                    color: var(--warning-color, #ffa600);
                }

                /* While nothing waits and the groups have no rows of their own, the line of those up to date is above the list. */
                .switch.quiet {
                    margin-top: 10px;
                }

                /* In a group under 374 px wide, what a bunch opens to gives some of its room back. */
                @container (max-width: 374px) {
                    .kids {
                        padding-left: 10px;
                    }
                }

                /* Where the button's text would cut the title short, as measured, the button is only its icon. */
                .tight .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .tight .action ha-icon {
                    display: inline-flex;
                }

                .tight .action span {
                    display: none;
                }

                /*
                 * A waiting row's or a bunch's version goes beside its name when every one fits there, as measured, on one
                 * line. Its name wraps between words only, as its longest word was measured to fit.
                 */
                .beside .row:not(.sib) > .info,
                .beside .sum > .info {
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 16px;
                }

                .beside .row:not(.sib) > .info > .name,
                .beside .sum > .info > .name {
                    overflow-wrap: break-word;
                }

                .beside .row:not(.sib) > .info > .ver,
                .beside .sum > .info > .ver {
                    flex: none;
                    white-space: nowrap;
                    text-align: end;
                }

                /*
                 * With install buttons in the list, the rows without one keep its 32 px and the gap free,
                 * so every version ends at the same line, less what the button stands out by. A pill is as wide as its text, so its
                 * row keeps none.
                 */
                .beside:has(.list .install) .row:not(.sib, :has(> .end)),
                .beside:has(.list .install) .row.sib:has(> .end > .ver) {
                    padding-right: calc(var(--uc-tint) + 40px);
                }

                /* Measuring: each name at its longest word, never broken inside one, beside its whole version. */
                .measuring .row:not(.sib) > .info > .name,
                .measuring .sum > .info > .name {
                    flex: none;
                    width: min-content;
                    overflow-wrap: normal;
                }

                .grp-name {
                    flex: 0 1 auto;
                }

                /* A touch leaves nothing lit, and nothing lights in the primary colour, which is for what is chosen. */
                @media (hover: hover) {
                    /* A row opens its entity. */
                    .row:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .sum:hover .chev,
                    .show:hover {
                        color: var(--primary-text-color);
                    }

                    /* A click of its own on a row that is lit already, so its disc is a tint on the row's. */
                    .install:not(:disabled):hover {
                        color: var(--primary-text-color);
                        /* 28 px inside the button's 32, which keeps the disc off the lit row's edges. */
                        background: radial-gradient(
                            closest-side,
                            color-mix(in srgb, var(--secondary-text-color) 24%, transparent) calc(100% - 2.5px),
                            transparent calc(100% - 2px)
                        );
                    }

                    .refresh:not(:disabled):hover {
                        color: var(--primary-text-color);
                        background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    }

                    .action.ghost:not(:disabled):hover {
                        filter: none;
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }

                    .action:not(:disabled):hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .spin {
                        animation: none;
                    }

                    .fold,
                    .chev,
                    .seg,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
      fadeStyles
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], UpdatesCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], UpdatesCard.prototype, "layout", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "config", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "open", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "opened", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "installs", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "now", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "beside", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "tight", 2);
UpdatesCard = __decorateClass([
  t3("updates-card")
], UpdatesCard);
export {
  UpdatesCard
};
