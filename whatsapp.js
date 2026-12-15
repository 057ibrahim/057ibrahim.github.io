(function (root) {
  var clean = function (s) { return String(s || "").replace(/\s+/g, " ").trim(); };
  function validate(i) {
    var e = {}, name = clean(i.name), phone = clean(i.phone), message = String(i.message || "").trim();
    if (!name) e.name = "Enter your name.";
    if (phone && !(/^\+?[\d\s().-]{7,20}$/.test(phone) && phone.replace(/\D/g, "").length >= 7)) e.phone = "Enter a valid number (7 or more digits) or leave it empty.";
    if (!message) e.message = "Enter a message."; else if (message.length > 800) e.message = "Keep the message under 800 characters.";
    return { ok: !Object.keys(e).length, errors: e, value: { name: name, phone: phone, message: message } };
  }
  function buildMessage(v) {
    return ["Hello Ibrahim Amin,", "", "My name is " + v.name + ".", ""]
      .concat(v.phone ? ["My WhatsApp number is " + v.phone + ".", ""] : [])
      .concat(["Message:", v.message, "", "I contacted you through your portfolio website."]).join("\n");
  }
  function buildUrl(number, v) { return "https://wa.me/" + String(number).replace(/\D/g, "") + "?text=" + encodeURIComponent(buildMessage(v)); }
  root.WA = { validate: validate, buildMessage: buildMessage, buildUrl: buildUrl };
  if (typeof module !== "undefined") module.exports = root.WA;
})(typeof window !== "undefined" ? window : globalThis);
