/*! updates-card 1.3.0 | MIT License */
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
var CARD_VERSION = "1.3.0";
var DEFAULT_SCROLL_INDICATOR = "both";
var FEATURE_INSTALL = 1;
var BUNCH_MIN = 3;
var DONE_KEEP = 5 * 6e4;
var VERSION_WAIT = 3 * 6e4;

// src/fade.ts
var SCROLL_INDICATORS = ["both", "fade", "scrollbar"];
function validScrollIndicator(config) {
  return config.scroll_indicator === void 0 || config.scroll_indicator === null || SCROLL_INDICATORS.includes(config.scroll_indicator);
}
function scrollIndicator(config, fallback) {
  return config.scroll_indicator ?? fallback;
}
function scrollIndicatorSchema(text) {
  return [
    {
      name: "scroll_indicator",
      selector: {
        select: {
          mode: "dropdown",
          options: SCROLL_INDICATORS.map((value) => ({ value, label: text(`editor.scroll_indicator_${value}`) }))
        }
      }
    }
  ];
}
function scrollIndicatorData(config, fallback) {
  return { ...config, scroll_indicator: scrollIndicator(config, fallback) };
}
function tidyScrollIndicator(config, fallback) {
  const tidied = { ...config };
  if (scrollIndicator(tidied, fallback) === fallback) {
    delete tidied.scroll_indicator;
  }
  return tidied;
}
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
        );
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px));
    }

    .fade-top.fade-bottom {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
            #000 calc(100% - var(--fade-length, 24px)),
            transparent
        );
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
  constructor(host, parts, indicator) {
    this.host = host;
    this.parts = parts;
    this.indicator = indicator;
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
    const indicator = this.indicator();
    const now = new Set(indicator === "scrollbar" ? [] : this.parts());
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
      part.classList.toggle("scroll-hidden", indicator === "fade");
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

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Updates card",
    description: "Update entities in groups, folded to one line when nothing is waiting",
    title: "Updates",
    invalid_configuration: "Invalid configuration",
    invalid_height: "Invalid height. height and max_height must be positive numbers of pixels, and height_mode auto, fixed or max.",
    invalid_row_step: "Invalid rounding. row_step must be full or half.",
    invalid_scroll_indicator: "Invalid scroll_indicator. It must be both, fade or scrollbar.",
    no_entities: "No update entities found",
    all_current: "All up to date",
    current_unreachable: "Up to date \xB7 {n} unreachable",
    pending_count: "{n} waiting for an update",
    attention_count: "{n} needing attention",
    all_updated: "All updated",
    current_count: "{n} up to date",
    unreachable_count: "{n} unreachable",
    reported: "reported {time}",
    show: "Show",
    hide: "Hide",
    install: "Update {name}",
    update_all: "Update all",
    update_all_running: "Updating all",
    stop: "Stop",
    stop_confirm: "Stop updating? The device being updated now may still finish.",
    updating: "Updating {name}",
    progress: "{done}/{n} done",
    failed: "{name} wasn't updated",
    not_installed: "The update ended, but the version is still {version}."
  },
  status: {
    running: "Updating",
    done: "Updated",
    failed: "Failed",
    unreachable: "Unreachable"
  },
  editor: {
    title: "Title",
    kind_filter: "Automatic",
    kind_filter_helper: "Updates by integration and area, new ones are included by themselves",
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
    integration_helper: "Only update entities of this integration.",
    areas: "Areas",
    areas_helper: "Only update entities in these areas, by the entity's own area or its device's.",
    exclude_areas: "Excluded areas",
    exclude_areas_helper: "No update entities from these areas.",
    exclude: "Excluded entities",
    exclude_helper: "Update entities never shown here.",
    entities: "Entities",
    entities_none: "No entities",
    entities_one: "{count} entity",
    entities_other: "{count} entities",
    entity_add: "Add entity",
    entity_new: "New entity",
    entity: "Entity",
    entity_helper: "An update entity, a sensor that counts waiting updates, or a problem sensor, shown only while on.",
    entity_name: "Name",
    entity_name_helper: "Shown instead of the name the card gives the row.",
    list_attribute: "List attribute",
    list_attribute_helper: "The attribute that lists what waits, shown when the row is opened.",
    reason_attribute: "Reason attribute",
    reason_attribute_helper: "The attribute that tells what the problem is.",
    age_attribute: "Age attribute",
    age_attribute_helper: "The attribute that tells how many days the oldest update has waited.",
    age_days: "Too old after days",
    age_days_helper: "From this many days on, the row's value is shown in orange.",
    reported_attribute: "Reported attribute",
    reported_attribute_helper: "The attribute that tells when the entity's source last reported, shown under the check when nothing waits.",
    names: "Names",
    names_helper: "Names of your own for this group's rows.",
    names_entity: "Entity",
    names_name: "Name",
    install_action: "Update all",
    install_action_helper: "What the Update all button does, such as a script that updates one device after another. Without it, there is no such button.",
    row_step: "Rounding in a sections view",
    row_step_helper: "With automatic row height, the card's height is rounded up to whole rows, or to half rows to save space.",
    row_step_full: "Whole rows",
    row_step_half: "Half rows",
    scroll_indicator: "Scrolling",
    scroll_indicator_helper: "Shown when the card's height is limited and its content doesn't all fit",
    scroll_indicator_both: "Faded edge and scrollbar",
    scroll_indicator_fade: "Faded edge",
    scroll_indicator_scrollbar: "Scrollbar"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "P\xE4ivityskortti",
    description: "P\xE4ivitysentiteetit ryhmitt\xE4in, yhdell\xE4 rivill\xE4 kun mit\xE4\xE4n ei ole odottamassa",
    title: "P\xE4ivitykset",
    invalid_configuration: "Virheelliset asetukset",
    invalid_height: "Virheellinen korkeus. Korkeuksien (height ja max_height) on oltava positiivisia lukuja pikselein\xE4, ja korkeustilan (height_mode) auto, fixed tai max.",
    invalid_row_step: "Virheellinen py\xF6ristys. Py\xF6ristyksen (row_step) on oltava full tai half.",
    invalid_scroll_indicator: "Virheellinen scroll_indicator. Sen on oltava both, fade tai scrollbar.",
    no_entities: "P\xE4ivitysentiteettej\xE4 ei l\xF6ytynyt",
    all_current: "Kaikki ajan tasalla",
    current_unreachable: "Ajan tasalla \xB7 {n} ei tavoitettavissa",
    pending_count: "{n} odottaa p\xE4ivityst\xE4",
    attention_count: "{n} vaatii huomiota",
    all_updated: "Kaikki p\xE4ivitetty",
    current_count: "{n} ajan tasalla",
    unreachable_count: "{n} ei tavoitettavissa",
    reported: "raportoitu {time}",
    show: "N\xE4yt\xE4",
    hide: "Piilota",
    install: "P\xE4ivit\xE4 {name}",
    update_all: "P\xE4ivit\xE4 kaikki",
    update_all_running: "P\xE4ivitet\xE4\xE4n kaikkia",
    stop: "Pys\xE4yt\xE4",
    stop_confirm: "Pys\xE4ytet\xE4\xE4nk\xF6 p\xE4ivitys? Juuri p\xE4ivittym\xE4ss\xE4 oleva laite voi viel\xE4 p\xE4ivitty\xE4 loppuun.",
    updating: "P\xE4ivitet\xE4\xE4n {name}",
    progress: "{done}/{n} valmiina",
    failed: "{name} ei p\xE4ivittynyt",
    not_installed: "P\xE4ivitys p\xE4\xE4ttyi, mutta versio on yh\xE4 {version}."
  },
  status: {
    running: "P\xE4ivitet\xE4\xE4n",
    done: "P\xE4ivitetty",
    failed: "Ep\xE4onnistui",
    unreachable: "Ei tavoitettavissa"
  },
  editor: {
    title: "Otsikko",
    kind_filter: "Automaattinen",
    kind_filter_helper: "P\xE4ivitykset integraation ja alueen mukaan, uudet tulevat mukaan itsest\xE4\xE4n",
    kind_list: "Valitut entiteetit",
    kind_list_helper: "Vain itse lis\xE4\xE4m\xE4si entiteetit, my\xF6s laskuri- ja ongelmasensorit",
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
    integration_helper: "Vain t\xE4m\xE4n integraation p\xE4ivitysentiteetit.",
    areas: "Alueet",
    areas_helper: "Vain n\xE4iden alueiden p\xE4ivitysentiteetit, entiteetin oman tai sen laitteen alueen mukaan.",
    exclude_areas: "Pois j\xE4tett\xE4v\xE4t alueet",
    exclude_areas_helper: "Ei p\xE4ivitysentiteettej\xE4 n\xE4ilt\xE4 alueilta.",
    exclude: "Pois j\xE4tett\xE4v\xE4t entiteetit",
    exclude_helper: "P\xE4ivitysentiteetit, joita ei koskaan n\xE4ytet\xE4 t\xE4ss\xE4.",
    entities: "Entiteetit",
    entities_none: "Ei entiteettej\xE4",
    entities_one: "{count} entiteetti",
    entities_other: "{count} entiteetti\xE4",
    entity_add: "Lis\xE4\xE4 entiteetti",
    entity_new: "Uusi entiteetti",
    entity: "Entiteetti",
    entity_helper: "P\xE4ivitysentiteetti, odottavia p\xE4ivityksi\xE4 laskeva sensori tai ongelmasensori, joka n\xE4ytet\xE4\xE4n vain p\xE4\xE4ll\xE4 ollessaan.",
    entity_name: "Nimi",
    entity_name_helper: "N\xE4ytet\xE4\xE4n kortin antaman nimen sijaan.",
    list_attribute: "Luettelon attribuutti",
    list_attribute_helper: "Attribuutti, joka luettelee odottavat p\xE4ivitykset. Luettelo n\xE4ytet\xE4\xE4n, kun rivi avataan.",
    reason_attribute: "Syyn attribuutti",
    reason_attribute_helper: "Attribuutti, joka kertoo ongelman syyn.",
    age_attribute: "I\xE4n attribuutti",
    age_attribute_helper: "Attribuutti, joka kertoo, montako p\xE4iv\xE4\xE4 vanhin p\xE4ivitys on odottanut.",
    age_days: "Liian vanha, p\xE4iv\xE4\xE4",
    age_days_helper: "N\xE4in monesta p\xE4iv\xE4st\xE4 alkaen rivin lukema n\xE4ytet\xE4\xE4n oranssina.",
    reported_attribute: "Raportointiajan attribuutti",
    reported_attribute_helper: "Attribuutti, joka kertoo, milloin entiteetin l\xE4hde viimeksi raportoi. N\xE4ytet\xE4\xE4n valintamerkin alla, kun mik\xE4\xE4n ei odota.",
    names: "Nimet",
    names_helper: "Omat nimet t\xE4m\xE4n ryhm\xE4n riveille.",
    names_entity: "Entiteetti",
    names_name: "Nimi",
    install_action: "P\xE4ivit\xE4 kaikki",
    install_action_helper: "Mit\xE4 P\xE4ivit\xE4 kaikki -painike tekee, esimerkiksi skripti, joka p\xE4ivitt\xE4\xE4 laitteet yksi kerrallaan. Jos j\xE4t\xE4t asetuksen tyhj\xE4ksi, P\xE4ivit\xE4 kaikki -painiketta ei n\xE4ytet\xE4.",
    row_step: "Py\xF6ristys osioihin jaetussa n\xE4kym\xE4ss\xE4",
    row_step_helper: "Automaattisella rivikorkeudella kortin korkeus py\xF6ristet\xE4\xE4n yl\xF6sp\xE4in kokonaisiin riveihin, tai tilan s\xE4\xE4st\xE4miseksi puolikkaisiin riveihin.",
    row_step_full: "Kokonaisiin riveihin",
    row_step_half: "Puolikkaisiin riveihin",
    scroll_indicator: "Vieritys",
    scroll_indicator_helper: "N\xE4kyy, kun kortin korkeus on rajattu eik\xE4 koko sis\xE4lt\xF6 mahdu siihen",
    scroll_indicator_both: "H\xE4ivytetty reuna ja vierityspalkki",
    scroll_indicator_fade: "H\xE4ivytetty reuna",
    scroll_indicator_scrollbar: "Vierityspalkki"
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

// src/height.ts
var HEIGHT_MODES = ["auto", "fixed", "max"];
var pixels = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
function validHeight(config) {
  return (config.height_mode == null || HEIGHT_MODES.includes(config.height_mode)) && pixels(config.height) && pixels(config.max_height);
}
function heightMode(config) {
  return config.height_mode ?? (config.height ? "fixed" : config.max_height ? "max" : "auto");
}
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
function heightStyle(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") {
    return "height: 100%";
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return `height: ${Math.max(config.height, minimum)}px`;
  }
  return mode === "max" && config.max_height ? `max-height: ${Math.max(config.max_height, minimum)}px` : "";
}
function gridMinRows(minimum) {
  return Math.max(1, Math.ceil((minimum + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
}
function heightCardSize(config, content, minimum = 0) {
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return Math.max(1, Math.round(Math.max(config.height, minimum) / 50));
  }
  return mode === "max" && config.max_height ? Math.max(1, Math.min(content, Math.round(Math.max(config.max_height, minimum) / 50))) : content;
}

// src/rows.ts
var ROW_STEPS = ["full", "half"];
var ROW_PX = 64;
var ROW_GAP_PX = 8;
function validRowStep(config) {
  return config.row_step === void 0 || config.row_step === null || ROW_STEPS.includes(config.row_step);
}
var step = (config) => config.row_step === "half" ? ROW_PX / 2 : ROW_PX;
var SLACK_PX = 0.01;
function drawnScale(card) {
  const layout = Number.parseFloat(getComputedStyle(card).width) || 0;
  const drawn = card.getBoundingClientRect().width;
  return layout > 0 && drawn > 0 ? drawn / layout : 1;
}
function filledHeight(content, config, limit = Infinity) {
  return Math.min(Math.max(1, Math.ceil((content - SLACK_PX + ROW_GAP_PX) / step(config))) * step(config) - ROW_GAP_PX, limit);
}
function spareRoom(filled, content) {
  return Math.max(0, Math.floor(filled - content + SLACK_PX));
}
function heldSpare(held, content) {
  const spare = spareRoom(held, content);
  return spare < ROW_PX ? spare : 0;
}
function fillLimit(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout !== "grid" || typeof rows === "number") {
    return 0;
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return 0;
  }
  if (mode !== "max" || !config.max_height) {
    return Infinity;
  }
  const down = Math.floor((config.max_height + ROW_GAP_PX) / step(config)) * step(config) - ROW_GAP_PX;
  return Math.max(down, filledHeight(minimum, config));
}
function filledStyle(config, layout, minimum, filled) {
  const limit = fillLimit(config, layout, minimum);
  if (!limit) {
    return heightStyle(config, layout, minimum);
  }
  return [limit < Infinity && `max-height: ${limit}px`, filled && `min-height: ${filled}px`].filter(Boolean).join("; ");
}
function rowStepSchema(config, text) {
  if (heightMode(config) === "fixed" && config.height) {
    return [];
  }
  return [
    {
      name: "row_step",
      selector: {
        select: { mode: "dropdown", options: ROW_STEPS.map((value) => ({ value, label: text(`editor.row_step_${value}`) })) }
      }
    }
  ];
}
function rowStepData(config) {
  return { ...config, row_step: config.row_step ?? "full" };
}
function tidyRowStep(config) {
  const tidied = { ...config };
  if (tidied.row_step !== "half" || heightMode(tidied) === "fixed" && tidied.height) {
    delete tidied.row_step;
  }
  return tidied;
}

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
  return (source.entities ?? []).map((item) => typeof item === "string" ? { entity: item } : item).filter((item) => !!item?.entity);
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
      entities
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
function statusOf(row, install, now) {
  if (!install) {
    return row.installing ? "running" : "pending";
  }
  if (install.doneAt !== void 0 || row.installed !== "" && row.installed !== install.from) {
    return "done";
  }
  if (install.error) {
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

// src/editor.ts
var ROW_DOMAINS = ["update", "sensor", "binary_sensor"];
var FILTER_KEYS2 = ["integration", "areas", "exclude_areas", "exclude", "names"];
var TYPED = ["title", "name", "list_attribute", "reason_attribute", "age_attribute", "reported_attribute"];
var KIND_ICONS = { filter: "mdi:filter-outline", list: "mdi:format-list-bulleted" };
var TYPING_MS = 350;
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
function typedOnly(after, before) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => TYPED.includes(key));
}
var UpdatesCardEditor = class extends i4 {
  constructor() {
    super();
    this.config = { type: "custom:updates-card" };
    this.choosing = false;
    this.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.send();
    });
  }
  setConfig(config) {
    this.config = normalizeConfig(config);
  }
  render() {
    if (!this.hass) return A;
    const text = (key) => this.text(key);
    return b2`${this.form(
      [{ name: "title", selector: { text: {} } }],
      { title: this.config.title },
      (value) => this.setTop({ title: value.title })
    )}
        ${this.groupList()}
        ${this.form(
      [
        { name: "install_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } },
        ...rowStepSchema(this.config, text),
        ...scrollIndicatorSchema(text)
      ],
      scrollIndicatorData(rowStepData(this.config), DEFAULT_SCROLL_INDICATOR),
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
            options: [{ value: "", label: "\u2013" }, ...updateIntegrations(this.hass).map((value) => ({ value, label: value }))]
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
  /** The groups, each a row that opens its settings under it. */
  groupList() {
    const groups = this.config.groups ?? [];
    const row = (group, index) => {
      const open = this.openGroup === index;
      return b2`<div class="item ${open ? "open" : ""}">
                    <button class="pick" @click=${() => this.toggleGroup(index)}>
                        <span class="icon"><ha-icon icon=${KIND_ICONS[groupKind(group)]}></ha-icon></span>
                        <span class="text"><b>${this.groupName(group, index)}</b><small>${this.groupSummary(index)}</small></span>
                        <ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                    </button>
                    ${this.tools(
        index,
        groups.length,
        (by) => this.moveGroup(index, by),
        () => this.removeGroup(index)
      )}
                </div>
                ${open ? b2`<div class="item-form">
                              ${this.form(
        [{ name: "group_name", selector: { text: {} } }],
        { group_name: group.name },
        (value) => this.setGroupName(index, value.group_name)
      )}
                              ${this.source(index)}
                          </div>` : A}`;
    };
    return b2`<div class="section">
            <div class="heading">${this.text("editor.groups")}<span>${groups.length}</span></div>
            ${groups.length ? groups.map(row) : b2`<div class="none">${this.text("editor.groups_none")}</div>`}
            <button class="add" aria-expanded=${this.choosing ? "true" : "false"} @click=${() => this.choosing = !this.choosing}>
                <ha-icon icon=${this.choosing ? "mdi:close" : "mdi:plus"}></ha-icon
                >${this.text(this.choosing ? "editor.group_cancel" : "editor.group_add")}
            </button>
            ${this.choosing ? b2`<div class="choices">
                          ${["filter", "list"].map(
      (kind) => b2`<button class="choice" @click=${() => this.addGroup(kind)}>
                                      <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
                                      <span class="text"
                                          ><b>${this.text(`editor.kind_${kind}`)}</b
                                          ><small>${this.text(`editor.kind_${kind}_helper`)}</small></span
                                      >
                                  </button>`
    )}
                      </div>` : A}
        </div>`;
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
  /** A group's listed entities, each a row that opens its settings under it. */
  entityList(group) {
    const items = this.listOf(group);
    const row = (item, index) => {
      const open = this.openEntity === index;
      const state = item.entity ? this.hass?.states[item.entity] : void 0;
      const title = item.name || state?.attributes.friendly_name || item.entity;
      return b2`<div class="entity ${open ? "open" : ""}">
                    <button class="pick" @click=${() => this.openEntity = open ? void 0 : index}>
                        <span class="icon"><ha-icon icon=${this.entityIcon(item.entity)}></ha-icon></span>
                        <span class="text"><b>${title || this.text("editor.entity_new")}</b><small>${item.entity}</small></span>
                    </button>
                    <button class="act" title=${this.text("editor.remove")} @click=${() => this.removeEntity(group, index)}>
                        <ha-icon icon="mdi:delete-outline"></ha-icon>
                    </button>
                </div>
                ${open ? b2`<div class="entity-form">${this.entityForm(group, index)}</div>` : A}`;
    };
    return b2`<div class="entities">
            <div class="heading">${this.text("editor.entities")}<span>${items.length}</span></div>
            ${items.length ? items.map(row) : b2`<div class="none">${this.text("editor.entities_none")}</div>`}
            <button class="add" @click=${() => this.addEntity(group)}>
                <ha-icon icon="mdi:plus"></ha-icon>${this.text("editor.entity_add")}
            </button>
        </div>`;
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
  /** Buttons to move a group up or down and to remove it. A list's rows are sorted by name, so its entities have none to move. */
  tools(index, count, move, remove) {
    return b2`<button class="act" title=${this.text("editor.move_up")} ?disabled=${index === 0} @click=${() => move(-1)}>
                <ha-icon icon="mdi:arrow-up"></ha-icon>
            </button>
            <button class="act" title=${this.text("editor.move_down")} ?disabled=${index === count - 1} @click=${() => move(1)}>
                <ha-icon icon="mdi:arrow-down"></ha-icon>
            </button>
            <button class="act" title=${this.text("editor.remove")} @click=${remove}>
                <ha-icon icon="mdi:delete-outline"></ha-icon>
            </button>`;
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
    this.setEntities(group, items, typedOnly(items[index], before));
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
    const config = tidyScrollIndicator(tidyRowStep({ ...this.config, ...value }), DEFAULT_SCROLL_INDICATOR);
    this.commit(config, typedOnly({ title: config.title }, { title: this.config.title }));
  }
  /** Tidies a configuration and hands it to Home Assistant. */
  commit(value, typed = false) {
    const config = { ...value };
    if (config.title == null) delete config.title;
    for (const key of ["groups", "install_action"]) {
      if (empty(config[key])) delete config[key];
    }
    this.config = config;
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
    else this.send();
  }
  send() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    const key = `editor.${name}_helper`;
    const helper = translate(this.language(), key);
    return helper === key ? void 0 : helper;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
UpdatesCardEditor.styles = i`
        .section {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .item,
        .entity {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .item.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
            opacity: 0.35;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .item:not(.open) .pick:hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            line-height: 0;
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
        .text b,
        .text small {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chev,
        .act {
            color: var(--secondary-text-color);
        }
        .act {
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            --mdc-icon-size: 20px;
        }
        .act:not(:disabled):hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .item-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .entities {
            margin: 12px 0 4px;
        }
        .entity .pick {
            padding: 4px;
        }
        .entity.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        .item-form .entity.open,
        .item-form .entity:not(.open) .pick:hover,
        .item-form .entity .icon,
        .item-form .entity-form {
            background: var(--card-background-color);
        }
        .item-form .act:not(:disabled):hover {
            background: var(--card-background-color);
        }
        .entity-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 8px;
            margin-bottom: 6px;
        }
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
            padding: 10px 12px;
            text-align: left;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
        }
        .choice:hover {
            background: var(--secondary-background-color);
        }
        .kind .text small,
        .choice .text small {
            white-space: normal;
        }
        .add {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 6px;
            padding: 6px 8px;
            color: var(--primary-color);
            border-radius: 8px;
            --mdc-icon-size: 20px;
        }
        .add:hover {
            background: var(--secondary-background-color);
        }
    `;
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

// src/updates-card.ts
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
var STATUS_LINE_PX = 19;
var HELD_FRAME_PX = 44 + STATUS_LINE_PX + 6 + 29 + 8 + 37 + 2;
var FIRST_ROW_PX = [
  [288, 44],
  [214, 58],
  [171, 73],
  [146, 87],
  [0, 102]
];
function narrowestWidth(columns) {
  return columns >= 12 ? 288 : columns >= 9 ? 214 : 140;
}
var px = (value) => parseFloat(value) || 0;
var SLACK_PX2 = 0.01;
var HEADER_ICONS = {
  current: "mdi:check-circle-outline",
  unreachable: "mdi:lan-disconnect",
  pending: "mdi:arrow-up-circle-outline",
  problem: "mdi:alert-circle-outline",
  running: "mdi:sync",
  failed: "mdi:alert-circle-outline"
};
var LARGE_CHECK_PX = 120;
var QUIET_GAP_PX = 6;
var CARD_PARTS = [".hd", ".hd-sub", ".bar", ".list", ".switch", ".message", ".idle"].map((part) => `:scope > ${part}`).join(", ");
function endHeight(element, scale = 1) {
  if (element.classList.contains("fold")) {
    const inner = element.firstElementChild;
    const last = inner?.lastElementChild;
    if (!element.classList.contains("open") || !inner || !last) {
      return 0;
    }
    const natural = (last.getBoundingClientRect().bottom - inner.getBoundingClientRect().top) / scale + px(getComputedStyle(last).marginBottom);
    return natural + childChange(inner, scale);
  }
  if (!element.querySelector(".fold")) {
    return element.getBoundingClientRect().height / scale;
  }
  const style = getComputedStyle(element);
  if (style.display !== "grid") {
    return element.getBoundingClientRect().height / scale + childChange(element, scale);
  }
  const columns = style.gridTemplateColumns.split(" ").length;
  const placed = [...element.children].map((child, index) => ({ child, index, order: parseInt(getComputedStyle(child).order) || 0 })).sort((a3, b3) => a3.order - b3.order || a3.index - b3.index).map(({ child }) => child);
  let height = px(style.paddingTop) + px(style.paddingBottom);
  for (let start = 0; start < placed.length; start += columns) {
    height += Math.max(...placed.slice(start, start + columns).map((child) => endHeight(child, scale)));
  }
  return height;
}
function childChange(element, scale) {
  let change = 0;
  for (const child of element.children) {
    change += endHeight(child, scale) - child.getBoundingClientRect().height / scale;
  }
  return change;
}
function startOf(row) {
  return { from: row.installed, to: row.latest, software: row.software, softwareKey: row.softwareKey };
}
function keyed(rows, render) {
  return c4(rows, (row) => row.entity_id, render);
}
function installAction(config) {
  return config.install_action?.action === "none" ? void 0 : config.install_action;
}
var UpdatesCard = class extends i4 {
  constructor() {
    super();
    this.open = false;
    this.opened = /* @__PURE__ */ new Set();
    this.installs = /* @__PURE__ */ new Map();
    this.now = Date.now();
    this.filled = 0;
    this.spare = 0;
    this.sliding = false;
    this.width = 0;
    this.beside = false;
    this.largeCheck = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    /** Whether the install-all script was running at the last update, whether its run has taken on its rows, and when it last stopped. */
    this.running = false;
    this.tookOn = false;
    this.groupList = [];
    /** The entities whose changes matter: the rows, their devices' other entities and the script. */
    this.watched = [];
    this.siblings = /* @__PURE__ */ new Map();
    this.toggleAll = () => {
      this.open = !this.open;
      this.slide();
    };
    this.slid = (event) => {
      const target = event.target;
      if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) {
        return;
      }
      const moving = [...this.renderRoot.querySelectorAll(".fold")].some(
        (fold) => fold !== target && (fold.getAnimations?.().length ?? 0) > 0
      );
      if (!moving) {
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
      }
    };
    new ScrollFade(
      this,
      () => this.heightStyle() ? this.renderRoot.querySelectorAll(".list, .idle") : [],
      () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR)
    );
  }
  static getConfigElement() {
    return document.createElement("updates-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  setConfig(config) {
    if (!config || config.groups !== void 0 && !Array.isArray(config.groups) || config.names !== void 0 && !Array.isArray(config.names) || (config.groups ?? []).some((group) => group?.entities != null && !Array.isArray(group.entities))) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    if (!validHeight(config)) {
      throw new Error(translate(browserLanguage(), "common.invalid_height"));
    }
    if (!validRowStep(config)) {
      throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
    }
    if (!validScrollIndicator(config)) {
      throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
    }
    this.config = normalizeConfig(config);
  }
  getCardSize() {
    const waiting = this.groupList.flatMap((g2) => g2.rows).filter((r6) => r6.pending).length;
    return heightCardSize(this.config ?? {}, waiting === 0 ? 1 : 2 + Math.min(waiting, 6), this.minimumHeight());
  }
  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto", min_rows: gridMinRows(this.minimumHeight()) };
  }
  /**
   * Held to a height, the header, the status line, a group's header, its first row and the line of those up to date still
   * fit, at the narrowest the card's columns allow or at its measured width if narrower. The texts above the list keep
   * to one line then. The progress bar of an update-all run takes its room from the list while the run goes on.
   */
  minimumHeight() {
    const narrowest = Math.min(narrowestWidth(this.gridColumns()), this.width || Infinity);
    return HELD_FRAME_PX - (this.untitled() ? STATUS_LINE_PX : 0) + FIRST_ROW_PX.find(([width]) => narrowest >= width)[1];
  }
  /** Whether the title is set empty, so the status line takes its place in the header. */
  untitled() {
    return this.config?.title === "";
  }
  /** The header: the icon and the title, or without a title the status line in its place, and the line under it. */
  header(icon, title, status, action = A) {
    if (this.untitled()) {
      return b2`<div class="hd">
                ${icon}
                <div class="hd-title hd-status" title=${status}>${status}</div>
                ${action}
            </div>`;
    }
    return b2`<div class="hd">
                ${icon}
                <div class="hd-title" title=${title}>${title}</div>
                ${action}
            </div>
            <div class="hd-sub" title=${status}>${status}</div>`;
  }
  /** The columns set in the layout tab, in either form Home Assistant has saved them, or a whole section. */
  gridColumns() {
    const config = this.config;
    const columns = config?.grid_options ? config.grid_options.columns : typeof config?.layout_options?.grid_columns === "number" ? config.layout_options.grid_columns * 3 : void 0;
    return typeof columns === "number" ? columns : 12;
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
      if (this.measureBeside() && this.measureIdle()) {
        this.fillRows();
      }
    });
  }
  /**
   * Held to a set height with nothing waiting, the check under the line is the large one when the room fits it with its
   * lines, so the room doesn't scroll for it. The room's height comes from the card and the lines' from its width, so
   * neither changes with the check's size and the choice can't flip back and forth. The room is measured as it will be once
   * the list has slid shut, so the check doesn't start small while the list still takes the room and grow at the slide's
   * end. Returns false when the layout changed.
   */
  measureIdle() {
    const card = this.renderRoot.querySelector("ha-card");
    const idle = card?.querySelector(":scope > .idle");
    const lines = idle?.querySelector(":scope > .idle-lines");
    const list = card?.querySelector(":scope > .list");
    const listHeight = list?.getBoundingClientRect().height ?? 0;
    if (!card || !idle || !lines || !idle.clientHeight && !listHeight) {
      return true;
    }
    const scale = drawnScale(card);
    const sliding = list ? Math.max(0, listHeight / scale - endHeight(list, scale)) : 0;
    const style = getComputedStyle(idle);
    const room = idle.clientHeight + sliding - px(style.paddingTop) - px(style.paddingBottom);
    const large = LARGE_CHECK_PX + px(style.rowGap) + px(getComputedStyle(lines).height) <= room + SLACK_PX2;
    if (large === this.largeCheck) return true;
    this.largeCheck = large;
    return false;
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
   * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
   * with `row_step: half`, so the cards under it stay on the rows, up to the limit of a card that grows up to one. The
   * room left over goes under the status line. Measured to where the folds' slides end rather than where they are, so the card is on its rows as a slide begins.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.clientWidth) {
      return;
    }
    const scale = drawnScale(card);
    const width = Math.round(card.getBoundingClientRect().width / scale);
    if (width !== this.width) {
      this.width = width;
    }
    const limit = fillLimit(this.config ?? {}, this.layout, this.minimumHeight());
    const held = !limit && Boolean(heightStyle(this.config ?? {}, this.layout, this.minimumHeight()));
    if (!limit && !held) {
      if (this.filled) this.filled = 0;
      if (this.spare) this.spare = 0;
      return;
    }
    const style = getComputedStyle(card);
    let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
    for (const part of card.querySelectorAll(CARD_PARTS)) {
      const partStyle = getComputedStyle(part);
      const inner = part.classList.contains("list") ? part.firstElementChild : null;
      const height = part.classList.contains("list") ? inner ? endHeight(inner, scale) : 0 : part.getBoundingClientRect().height / scale;
      content += px(partStyle.marginTop) + height + px(partStyle.marginBottom);
    }
    content -= this.spareShown(card);
    if (held) {
      const idle = card.querySelector(":scope > .idle");
      const spare2 = idle ? 0 : heldSpare(card.getBoundingClientRect().height / scale, content);
      if (this.filled) this.filled = 0;
      if (spare2 !== this.spare) this.spare = spare2;
      return;
    }
    const filled = filledHeight(content, this.config ?? {}, limit);
    const spare = spareRoom(filled, content);
    if (filled !== this.filled) {
      this.filled = filled;
    }
    if (spare !== this.spare) {
      this.spare = spare;
    }
  }
  /** The spare room as drawn now, which while a fold slides is somewhere between the old and the new. */
  spareShown(card) {
    const quiet = card.querySelector(":scope > .switch.quiet");
    if (quiet) {
      return Math.max(0, (parseFloat(getComputedStyle(quiet).marginTop) || 0) - QUIET_GAP_PX);
    }
    const below = card.querySelector(":scope > .list, :scope > .message");
    return Math.max(0, below ? parseFloat(getComputedStyle(below).marginTop) || 0 : 0);
  }
  /** The card's inline style: the height it is held to, or the rows it fills up to any limit, with their spare room under the status line. */
  cardStyle() {
    const style = filledStyle(this.config ?? {}, this.layout, this.minimumHeight(), this.filled);
    return this.spare ? [style, `--uc-spare: ${this.spare}px`].filter(Boolean).join("; ") : style;
  }
  /** The card's classes: held to a height, its texts above the list keep to one line, and a slide moves its rows along. */
  cardClass() {
    return [this.heightStyle() && "held", this.sliding && "sliding", this.beside && "beside"].filter(Boolean).join(" ");
  }
  /** A fold set sliding: the card fills its rows along with the slide until the slide's end, or a second in case none comes. */
  slide() {
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => this.sliding = false, 1e3);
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
    return this.watched.some((id) => previous.states[id] !== this.hass?.states[id]);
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
    const installs = new Map(this.installs);
    const scriptOn = !!script && hass.states[script]?.state === "on";
    if (scriptOn && !this.running) {
      for (const [id, install] of installs) {
        if (install.by === "run") {
          installs.delete(id);
        }
      }
      this.tookOn = false;
    }
    for (const [id, install] of installs) {
      const row = rows.get(id);
      if (row?.pending && statusOf(row, install, this.now) === "done" && !(install.by === "run" && scriptOn)) {
        installs.delete(id);
      }
    }
    if (scriptOn) {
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
    } else if (this.running) {
      this.runEnded = Date.now();
    }
    this.running = scriptOn;
    for (const [id, install] of installs) {
      const row = rows.get(id);
      const status = row ? statusOf(row, install, this.now) : void 0;
      if (!row || install.by === "run" && !this.running && status !== "done") {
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
    const ticking = this.running || installs.size > 0 || [...rows.values()].some((r6) => r6.installing);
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
    this.watched = [...held, ...held.flatMap((id) => this.siblingIds(hass, id)), ...script ? [script] : []];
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
      return b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()}>
                <div class="hd"><div class="hd-title" title=${title}>${title}</div></div>
                <div class="message">${this.text("common.no_entities")}</div>
            </ha-card>`;
    }
    const shown = new Map([...all.values()].map((row) => [row.entity_id, this.shown(row)]));
    const active = [...shown.values()].filter((s5) => s5.status !== "pending" || s5.row.pending);
    const current = [...all.values()].filter(
      (r6) => !shown.get(r6.entity_id).row.pending && !r6.unreachable && !this.installs.has(r6.entity_id)
    );
    const unreachable = [...all.values()].filter((r6) => r6.unreachable && !this.installs.has(r6.entity_id));
    if (active.length === 0) {
      return this.folded(title, current.length, unreachable.length);
    }
    const script = scriptOf(this.config.install_action);
    const runs = [...this.installs.values()].filter((i7) => i7.by === "run");
    const busy = active.some((s5) => s5.status === "running");
    let action = A;
    if (this.running && script) {
      action = b2`<button class="action ghost" @click=${() => this.stop(script)}>
                <ha-icon icon="mdi:stop"></ha-icon><span>${this.text("common.stop")}</span>
            </button>`;
    } else if (installAction(this.config) && active.some((s5) => s5.row.pending && s5.row.canInstall)) {
      const label = this.text("common.update_all");
      action = b2`<button
                class="action"
                title=${label}
                aria-label=${label}
                ?disabled=${busy}
                @click=${() => this.act(installAction(this.config))}
            >
                <ha-icon icon="mdi:update"></ha-icon><span>${label}</span>
            </button>`;
    }
    const status = this.statusLine(active, runs);
    const state = busy || this.running ? "running" : active.some((s5) => s5.status === "failed") ? "failed" : active.some((s5) => s5.row.pending && s5.row.kind !== "problem") ? "pending" : active.some((s5) => s5.row.pending) ? "problem" : "current";
    const currentText = this.text("common.current_count", { n: current.length });
    return b2`
            <ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
                ${this.header(this.headerIcon(state), title, status, action)}
                ${this.running && runs.length > 0 ? this.progress(runs) : A}
                <div class="list">
                    <div class="cols">${this.groupList.map((group) => this.waitingGroup(group, shown, busy))}</div>
                </div>
                ${current.length > 0 ? b2`<button class="switch" aria-expanded=${this.open ? "true" : "false"} @click=${this.toggleAll}>
                              <span class="switch-text" title=${currentText}>${currentText}</span>
                              <span>${this.text(this.open ? "common.hide" : "common.show")}</span>
                          </button>` : A}
            </ha-card>
        `;
  }
  /** The icon before the title, which tells at a glance what the status line under it says. */
  headerIcon(state) {
    return b2`<ha-icon class="hd-icon ${state} ${state === "running" ? "spin" : ""}" icon=${HEADER_ICONS[state]}></ha-icon>`;
  }
  /**
   * While nothing waits, as in wud-queue-card: the header with a check, or with a cut connection while a device is out of
   * reach, the status line, and the line of those up to date, which opens to the rows up to date and those out of reach, by
   * group. With no rows at all, as when the groups hold only problem sensors that are off, there is no line to open.
   */
  folded(title, current, unreachable) {
    const status = unreachable > 0 ? this.text("common.current_unreachable", { n: unreachable }) : this.text("common.all_current");
    const count = current > 0 ? this.text("common.current_count", { n: current }) : this.text("common.unreachable_count", { n: unreachable });
    const rows = current + unreachable > 0;
    const idle = this.setHeight() && (!this.open || !rows);
    return b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
            ${this.header(this.headerIcon(unreachable > 0 ? "unreachable" : "current"), title, status)}
            ${rows ? b2`<button class="switch quiet" aria-expanded=${this.open ? "true" : "false"} @click=${this.toggleAll}>
                              <span class="switch-text" title=${count}>${count}</span>
                              <span>${this.text(this.open ? "common.hide" : "common.show")}</span>
                          </button>
                          <div class="list ${idle ? "shut" : ""}">
                              ${this.fold(this.open, b2`<div class="cols">${this.groupList.map((group) => this.quietGroup(group))}</div>`)}
                          </div>` : A}
            ${idle ? this.idle() : A}
        </ha-card>`;
  }
  /**
   * The room a card held to a set height has under its one shut line: a check, and a line for each named group with
   * devices, with how many are up to date and how many out of reach. The groups without a name share a line when a named
   * group has one too. Each row that tells when it last reported has a line of its own under its group's, saying so, or
   * in place of them when no group with devices has a name. More lines than fit scroll.
   */
  idle() {
    const groups = this.groupList.filter((group) => group.rows.length > 0);
    const unnamed = [
      ...new Map(
        groups.filter((group) => !group.name).flatMap((group) => group.rows).map((row) => [row.entity_id, row])
      ).values()
    ];
    const reports = (rows, sub) => rows.filter((row) => row.reported !== void 0).map((row) => this.rowLine(row, sub));
    const named = groups.some((group) => group.name);
    const lines = named ? [
      ...groups.filter((group) => group.name).flatMap((group) => [this.groupLine(group.name, group.rows), ...reports(group.rows, true)]),
      ...unnamed.length > 0 ? [this.groupLine(void 0, unnamed), ...reports(unnamed, true)] : []
    ] : reports(unnamed, false);
    return b2`<div class="idle">
            <ha-icon class="idle-icon ${this.largeCheck ? "large" : ""}" icon="mdi:check-circle-outline"></ha-icon>
            <div class="idle-lines">
                ${lines.map(
      ({ icon, text, sub }) => b2`<div class="idle-line ${sub ? "sub" : ""}">
                            <ha-icon icon=${icon}></ha-icon>
                            <span title=${text}>${text}</span>
                        </div>`
    )}
            </div>
        </div>`;
  }
  /** A line under the check for a group, or for the groups without a name together: how many are up to date and out of reach. */
  groupLine(name, rows) {
    const unreachable = rows.filter((r6) => r6.unreachable).length;
    const current = rows.length - unreachable;
    const text = [
      name,
      current > 0 ? this.text("common.current_count", { n: current }) : "",
      unreachable > 0 ? this.text("common.unreachable_count", { n: unreachable }) : ""
    ].filter(Boolean).join(" \xB7 ");
    return { icon: unreachable > 0 ? "mdi:lan-disconnect" : "mdi:check", text };
  }
  /** A line under the check for one row: when it last reported, and whether it is out of reach. Under its group's line, it is muted. */
  rowLine(row, sub) {
    const text = [
      row.name,
      row.unreachable ? this.text("status.unreachable") : "",
      this.text("common.reported", { time: this.ago(row.reported) })
    ].filter(Boolean).join(" \xB7 ");
    return { icon: row.unreachable ? "mdi:lan-disconnect" : "mdi:check", text, sub };
  }
  /** How long ago a moment was, in minutes, hours or days, in the viewer's language. */
  ago(time) {
    const minutes = Math.max(0, Math.floor((this.now - time) / 6e4));
    const format = new Intl.RelativeTimeFormat(this.language(), { numeric: "auto" });
    if (minutes < 60) {
      return format.format(-minutes, "minute");
    }
    return minutes < 48 * 60 ? format.format(-Math.floor(minutes / 60), "hour") : format.format(-Math.floor(minutes / 1440), "day");
  }
  /** Whether the card is held to a height that is set, fixed or in rows, and so may have room left under its content. */
  setHeight() {
    return this.heightStyle().startsWith("height");
  }
  /** A group while nothing waits: its rows up to date, then its line of those out of reach. */
  quietGroup(group) {
    const current = group.rows.filter((r6) => !r6.unreachable);
    const unreachable = group.rows.filter((r6) => r6.unreachable);
    if (group.rows.length === 0) {
      return A;
    }
    return b2`<div class="group">
            ${group.name ? b2`<div class="grp-h"><span class="grp-name" title=${group.name}>${group.name}</span><span class="n">${current.length}</span></div>` : A}
            ${current.length > 0 ? b2`<div class="grp-body">${keyed(current, (r6) => this.currentRow(r6))}</div>` : A}
            ${this.unreachableLine(group, unreachable)}
        </div>`;
  }
  /** A group while updates wait: its bunches and single rows, its line of those out of reach, and when opened, the rest. */
  waitingGroup(group, shown, busy) {
    const mine = group.rows.map((r6) => shown.get(r6.entity_id));
    const active = mine.filter((s5) => s5.status !== "pending" || s5.row.pending);
    const unreachable = group.rows.filter((r6) => r6.unreachable && !this.installs.has(r6.entity_id));
    const current = mine.filter((s5) => !active.includes(s5) && !s5.row.unreachable).map((s5) => s5.row);
    const rest = b2`<div class="grp-body">${keyed(current, (r6) => this.currentRow(r6))}</div>`;
    const header = group.name ? b2`<div class="grp-h"><span class="grp-name" title=${group.name}>${group.name}</span></div>` : A;
    const quiet = active.length === 0 && unreachable.length === 0;
    if (quiet && current.length === 0) {
      return A;
    }
    const { bunches, singles } = bunchesOf(active.map((s5) => s5.row));
    const byId = new Map(active.map((s5) => [s5.row.entity_id, s5]));
    return this.fold(
      !quiet || this.open,
      b2`<div class="group">
                ${header}
                ${c4(
        bunches,
        (bunch) => bunch.key,
        (bunch) => this.bunch(group, bunch, byId, busy)
      )}
                ${singles.length > 0 ? b2`<div class="grp-body">${keyed(singles, (r6) => this.waitingRow(byId.get(r6.entity_id), busy))}</div>` : A}
                ${current.length > 0 ? this.fold(quiet || this.open, rest) : A} ${this.unreachableLine(group, unreachable)}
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
      const kind = statuses.includes("running") ? "running" : done === runs.length ? "done" : "off";
      pill = b2`<span class="pill ${kind}">
                ${statuses.includes("running") ? b2`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : A}${done}/${runs.length}
            </span>`;
    } else if (statuses.includes("running")) {
      pill = this.pill("running");
    } else if (statuses.includes("failed")) {
      pill = this.pill("failed");
    }
    return b2`
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <ha-icon class="chev" icon=${isOpen ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
                <span class="info">
                    <span class="name">${bunch.software}<span class="count">${bunch.rows.length}</span></span>
                    ${this.versions(bunch.from, bunch.latest)}
                </span>
                ${pill === A ? A : b2`<span class="end">${pill}</span>`}
            </button>
            ${this.fold(isOpen, b2`<div class="grp-body">${keyed(bunch.rows, (r6) => this.waitingRow(byId.get(r6.entity_id), busy))}</div>`)}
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
    const offerInstall = row.canInstall && !row.unreachable && !this.running && (status === "pending" || status === "failed");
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
                <ha-icon class="chev" icon=${isOpen ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
                <span class="info"><span class="name">${row.name}</span>${this.quantity(row)}</span>
            </button>
            ${this.fold(isOpen, b2`<div class="grp-body">${items.map((item) => b2`<div class="item">${item}</div>`)}</div>`)}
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
            <button class="off-line" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <ha-icon icon="mdi:lan-disconnect"></ha-icon>
                <span class="grow">${this.text("common.unreachable_count", { n: rows.length })}</span>
                <span>${this.text(isOpen ? "common.hide" : "common.show")}</span>
            </button>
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
    return b2`<span class="ver ${old ? "old" : ""}">${from ? `${from} \u2192 ` : "\u2192 "}<span class="new">${to}</span></span>`;
  }
  pill(status) {
    return b2`<span class="pill ${status}">
            ${status === "running" ? b2`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : A}${this.text(`status.${status}`)}
        </span>`;
  }
  /** One line under the title: what is installing, what failed, or how much is waiting. */
  statusLine(active, runs) {
    const names = (status) => active.filter((s5) => s5.status === status).map((s5) => s5.row.name).join(", ");
    const progress = this.running && runs.length > 0 ? this.text("common.progress", { done: runs.filter((i7) => i7.doneAt !== void 0).length, n: runs.length }) : "";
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
  /** A thin bar with a segment per row of the run, coloured by how it is going. */
  progress(runs) {
    const done = runs.filter((i7) => i7.doneAt !== void 0).length;
    const running = [...this.installs.entries()].some(
      ([id, i7]) => i7.by === "run" && i7.doneAt === void 0 && this.hass?.states[id]?.attributes.in_progress
    );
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
  heightStyle() {
    return heightStyle(this.config ?? {}, this.layout, this.minimumHeight());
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
      i`
                /* A column, so that with a height of its own the header and the bottom line stay put and the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change in the rows filled would animate. Only a slide does. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    container-type: inline-size;
                    --uc-soft: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
                    --uc-track: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.08);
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

                .hd {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 12px 0 16px;
                }

                /* An icon before the title for the card's state, as in wud-queue-card. Green is for nothing to do. */
                .hd-icon {
                    flex: none;
                    color: var(--success-color, #43a047);
                }

                .hd-icon.pending,
                .hd-icon.running {
                    color: var(--primary-color);
                }

                .hd-icon.unreachable,
                .hd-icon.problem {
                    color: var(--warning-color, #ffa600);
                }

                .hd-icon.failed {
                    color: var(--error-color, #db4437);
                }

                /* A letter's blank side bearing, about 0.083 em in Roboto, grows with the title's size, so the title moves left by
                   its difference to the 12 px status line's to start where that line's letters do. */
                .hd-title {
                    flex: 1 1 auto;
                    min-width: 0;
                    margin-left: calc(12px * 0.083 - 0.083em);
                    font-size: var(--ha-card-header-font-size, 18px);
                    line-height: 1.4;
                }

                .hd-sub {
                    flex: none;
                    padding: 0 16px 2px;
                    font-size: 12px;
                }

                /* With no title, the status line takes its place beside the icon, at its own size. */
                .hd-title.hd-status {
                    font-size: 12px;
                }

                /* Under the icon, the status line starts where the title does: the header's padding, the icon and the gap. */
                .hd:has(.hd-icon) + .hd-sub {
                    padding-left: 50px;
                }

                .message {
                    padding: 4px 16px 14px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                /* The card's one call to action, so it looks like one on any theme. */
                .action {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12.5px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    border-radius: 16px;
                    padding: 5px 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .action ha-icon {
                    display: none;
                }

                .action.ghost {
                    color: var(--primary-text-color);
                    background: var(--uc-track);
                }

                .action.ghost ha-icon {
                    display: inline-flex;
                }

                .action:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                .bar {
                    flex: none;
                    display: flex;
                    gap: 3px;
                    margin: 8px 16px 0;
                }

                .seg {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background: color-mix(in srgb, var(--secondary-text-color) 35%, transparent);
                }

                .seg.running {
                    background: var(--primary-color);
                    opacity: 0.6;
                }

                .seg.done {
                    background: var(--success-color, #43a047);
                }

                /* The room a whole row leaves over goes under the header. */
                .list,
                .message {
                    margin-top: var(--uc-spare, 0px);
                }

                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                }

                .cols {
                    padding: 6px 0 4px;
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

                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                }

                /* Side by side when there is room, each group laid out by its own width. */
                .group {
                    container-type: inline-size;
                    min-width: 0;
                }

                @container (min-width: 700px) {
                    .cols {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        column-gap: 8px;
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
                    padding: 10px 12px 2px 16px;
                    font-size: 12px;
                    font-weight: 500;
                    letter-spacing: 0.02em;
                    text-transform: uppercase;
                    color: var(--secondary-text-color);
                }

                .grp-h .n {
                    font-weight: 400;
                }

                .grp-body {
                    margin-left: 16px;
                    border-left: 2px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                .grp-body .row {
                    padding-left: 12px;
                }

                .row,
                .sum {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: 100%;
                    box-sizing: border-box;
                    padding: 3px 12px 3px 16px;
                    min-height: 40px;
                    cursor: pointer;
                }

                .sum {
                    min-height: 44px;
                }

                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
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
                    font-size: 11.5px;
                    color: var(--secondary-text-color);
                }

                .ver .new {
                    color: var(--primary-color);
                    font-weight: 500;
                }

                .end {
                    flex: none;
                    max-width: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    color: var(--secondary-text-color);
                }

                .muted {
                    opacity: 0.62;
                }

                .count {
                    font-size: 11px;
                    color: var(--secondary-text-color);
                    background: var(--uc-track);
                    border-radius: 8px;
                    padding: 0 6px;
                    margin-left: 6px;
                    vertical-align: 1px;
                    white-space: nowrap;
                }

                .install {
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    background: color-mix(in srgb, var(--primary-color) 30%, transparent);
                    color: var(--primary-text-color);
                    display: grid;
                    place-items: center;
                    --mdc-icon-size: 17px;
                }

                .install:disabled {
                    opacity: 0.35;
                    cursor: default;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    font-size: 11px;
                    font-weight: 500;
                    border-radius: 10px;
                    padding: 1px 8px;
                    white-space: nowrap;
                    --mdc-icon-size: 12px;
                }

                .pill.running {
                    background: var(--uc-soft);
                    color: var(--primary-color);
                }

                .pill.done {
                    background: rgba(var(--rgb-success-color, 67, 160, 71), 0.12);
                    color: var(--success-color, #43a047);
                }

                .pill.failed {
                    background: rgba(var(--rgb-error-color, 219, 68, 55), 0.1);
                    color: var(--error-color, #db4437);
                }

                .pill.off {
                    background: var(--uc-track);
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

                .errline {
                    margin: 0 12px 6px 12px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--error-color, #db4437);
                    background: rgba(var(--rgb-error-color, 219, 68, 55), 0.1);
                }

                /* A count reads as a quantity rather than a version. */
                .ver.qty {
                    font-family: inherit;
                    font-size: 12px;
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
                    font-size: 11.5px;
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
                    margin: 0 12px 6px 12px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--primary-text-color);
                    background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.14);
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

                /* A rule above it, inset as the rows are, keeps it apart from the rows before it. */
                .off-line {
                    --uc-inset: 16px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    margin-top: 6px;
                    padding: 10px 12px 2px var(--uc-inset);
                    background: linear-gradient(var(--divider-color, rgba(0, 0, 0, 0.12)), var(--divider-color, rgba(0, 0, 0, 0.12)))
                        no-repeat left var(--uc-inset) top 0 / calc(100% - var(--uc-inset) - 12px) 1px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    opacity: 0.8;
                    --mdc-icon-size: 16px;
                }

                .off-state {
                    font-size: 11.5px;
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
                    padding: 9px 16px;
                    font-size: 12.5px;
                    color: var(--secondary-text-color);
                }

                /*
                 * While nothing waits, the line of those up to date stays above the list, out of what scrolls, with room
                 * above it as the groups have while updates wait, and what a whole row leaves over on top of that.
                 */
                .switch.quiet {
                    flex: none;
                    margin-top: calc(var(--uc-spare, 0px) + ${QUIET_GAP_PX}px);
                }

                .switch.quiet + .list {
                    margin-top: 0;
                }

                /* A narrow card gives the rows the room its indents would take, and the title the room of the button's text. */
                @container (max-width: 300px) {
                    .hd,
                    .row,
                    .sum,
                    .grp-h {
                        padding-left: 10px;
                    }

                    .off-line {
                        --uc-inset: 10px;
                    }

                    .hd-sub,
                    .switch {
                        padding-left: 10px;
                        padding-right: 10px;
                    }

                    .hd:has(.hd-icon) + .hd-sub {
                        padding-left: 44px;
                    }

                    .bar {
                        margin-left: 10px;
                        margin-right: 10px;
                    }

                    .grp-body {
                        margin-left: 10px;
                    }

                    .grp-body .row {
                        padding-left: 8px;
                    }

                    .action {
                        width: 32px;
                        height: 32px;
                        padding: 0;
                        border-radius: 50%;
                        justify-content: center;
                        --mdc-icon-size: 18px;
                    }

                    .action ha-icon {
                        display: inline-flex;
                    }

                    .action span {
                        display: none;
                    }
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
                 * With install buttons in the list, shut bunches' too, the rows without one keep its 30 px and the gap free,
                 * so every version ends at the same line. A pill is as wide as its text, so its row keeps none.
                 */
                .beside:has(.list .install) .row:not(.sib, :has(> .end)),
                .beside:has(.list .install) .sum:not(:has(> .end)),
                .beside:has(.list .install) .row.sib:has(> .end > .ver) {
                    padding-right: 52px;
                }

                /* Measuring: each name at its longest word, never broken inside one, beside its whole version. */
                .measuring .row:not(.sib) > .info > .name,
                .measuring .sum > .info > .name {
                    flex: none;
                    width: min-content;
                    overflow-wrap: normal;
                }

                /* Held to a height, the texts above the list and the line under it keep to one line, cut short with their text as a tooltip. */
                .held .hd-title,
                .held .hd-sub,
                .held .grp-name,
                .held .switch-text {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* Held, the list scrolls, so its scrollbar and its end keep off the card's edges. A shut one has neither. */
                .held .list:not(.shut) {
                    scrollbar-gutter: stable;
                    margin-right: 4px;
                    margin-bottom: 8px;
                }

                .held .cols {
                    padding-bottom: 0;
                }

                /* Held and shut, the room under the line goes to the check and the groups' lines instead of the list. */
                .held .list.shut {
                    flex: none;
                }

                /* With more groups than fit, it scrolls from its top. The list is shut, so it is the card's only scroller. */
                .idle {
                    flex: 1 1 auto;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: safe center;
                    gap: 4px;
                    padding: 0 16px 12px;
                    color: var(--secondary-text-color);
                }

                .idle-icon {
                    --mdc-icon-size: 64px;
                    flex: none;
                    margin-bottom: 4px;
                    color: var(--success-color, #43a047);
                    opacity: 0.5;
                }

                /* When the room fits it with its lines. Its size and the room under it add up to LARGE_CHECK_PX. */
                .idle-icon.large {
                    --mdc-icon-size: 100px;
                    margin-bottom: 20px;
                }

                /* Each line is centred on its own, under the check. */
                .idle-lines {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4px;
                    min-width: 0;
                    max-width: 100%;
                }

                /* A line wraps rather than cut short, as the room scrolls when they don't fit, its icon centred on its text. */
                .idle-line {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    max-width: 100%;
                    font-size: 12px;
                    line-height: 16px;
                    --mdc-icon-size: 16px;
                }

                .idle-line ha-icon {
                    flex: none;
                }

                .idle-line.sub {
                    color: var(--secondary-text-color);
                }

                .idle-line span {
                    min-width: 0;
                    overflow-wrap: anywhere;
                }

                .grp-name {
                    flex: 0 1 auto;
                }

                /* The rows the card fills, and the room under the header, change along with a slide, not on ha-card's own timing. */
                ha-card.sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                ha-card.sliding > .list {
                    transition:
                        margin var(--ha-animation-duration-normal, 250ms) ease,
                        padding var(--ha-animation-duration-normal, 250ms) ease;
                }

                /* While nothing waits, the room is the margin above the line of those up to date. */
                ha-card.sliding > .switch.quiet {
                    transition: margin var(--ha-animation-duration-normal, 250ms) ease;
                }

                @media (prefers-reduced-motion: reduce) {
                    .spin {
                        animation: none;
                    }

                    .fold,
                    ha-card.sliding,
                    ha-card.sliding > .list,
                    ha-card.sliding > .switch.quiet {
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
], UpdatesCard.prototype, "filled", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "spare", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "width", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "beside", 2);
__decorateClass([
  r5()
], UpdatesCard.prototype, "largeCheck", 2);
UpdatesCard = __decorateClass([
  t3("updates-card")
], UpdatesCard);
export {
  UpdatesCard,
  endHeight
};
