import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IS_DEMO, api, formatMoney, type Order, type ShippingAddress } from "../api/client";
import { useCart } from "../context/CartContext";

/** Test values only: the demo is public and has no server, so nothing real should be typed here. */
const demoAddress: ShippingAddress = {
  line1: "1 Example Street",
  city: "Testville",
  country: "Demoland",
  postalCode: "00000",
};

interface CardDetails {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

const demoCard: CardDetails = { name: "Demo Shopper", number: "4242 4242 4242 4242", expiry: "12/29", cvc: "123" };

type Step = "address" | "payment" | "review";

const steps: { id: Step; label: string }[] = [
  { id: "address", label: "Address" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
];

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function formatCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function Checkout() {
  const { lines, total, clear, keyFor } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("address");
  const [address, setAddress] = useState<ShippingAddress>(demoAddress);
  const [card, setCard] = useState<CardDetails>(demoCard);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const stepIndex = steps.findIndex((entry) => entry.id === step);

  if (order) {
    return (
      <section className="page-narrow">
        <p className="eyebrow">Order confirmed</p>
        <h1>Thank you</h1>
        <p className="notice">
          Order <span className="mono">{order.id}</span> for {formatMoney(order.total, order.currency)} is{" "}
          {order.status}. A receipt would go to the address on the account.
        </p>
        <p className="notice">
          Shipping to {address.line1}, {address.city}, {address.country} {address.postalCode}.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/orders">
            See your orders
          </Link>
          <Link className="btn btn-quiet" to="/">
            Keep shopping
          </Link>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="page-narrow">
        <h1>Checkout</h1>
        <p className="notice">There is nothing to check out.</p>
        <Link to="/">Browse the catalogue</Link>
      </section>
    );
  }

  function addressComplete(): boolean {
    return Boolean(address.line1.trim() && address.city.trim() && address.country.trim() && address.postalCode.trim());
  }

  function cardComplete(): boolean {
    const number = digitsOnly(card.number);
    const [month, year] = card.expiry.split("/");
    const monthOk = Number(month) >= 1 && Number(month) <= 12;
    return (
      card.name.trim().length > 1 &&
      number.length >= 13 &&
      number.length <= 19 &&
      monthOk &&
      (year ?? "").length === 2 &&
      /^\d{3,4}$/.test(card.cvc)
    );
  }

  function goNext() {
    setError(null);
    if (step === "address" && !addressComplete()) {
      setError("Fill in the street address, city, country and postal code before continuing.");
      return;
    }
    if (step === "payment" && !cardComplete()) {
      setError("Check the card details: name, 13 to 19 digits, MM/YY expiry and a 3 or 4 digit code.");
      return;
    }
    const next = steps[stepIndex + 1];
    if (next) setStep(next.id);
  }

  function goBack() {
    setError(null);
    const previous = steps[stepIndex - 1];
    if (previous) setStep(previous.id);
    else navigate("/cart");
  }

  async function placeOrder() {
    setPlacing(true);
    setError(null);
    try {
      const result = await api.createOrder(
        lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
        address,
      );
      setOrder(result.order);
      clear();
    } catch (cause) {
      setError((cause as Error).message || "The order could not be placed.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="page">
      <h1>Checkout</h1>
      <p className="demo-callout" role="note">
        Demo checkout. No payment is taken and no order is sent anywhere. The address and card below
        are test values, and this page asks you not to type real ones.
      </p>

      <ol className="steps">
        {steps.map((entry, index) => (
          <li
            key={entry.id}
            className={index === stepIndex ? "step is-current" : index < stepIndex ? "step is-done" : "step"}
          >
            <span className="step-dot">{index < stepIndex ? "✓" : index + 1}</span>
            <span>{entry.label}</span>
          </li>
        ))}
      </ol>

      <div className="checkout">
        <div className="form">
          {step === "address" ? (
            <fieldset className="fieldset">
              <legend>Delivery address (test values)</legend>
              <div className="field">
                <label className="label" htmlFor="line1">
                  Street address
                </label>
                <input
                  id="line1"
                  required
                  autoComplete="address-line1"
                  value={address.line1}
                  onChange={(event) => setAddress({ ...address, line1: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  required
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={(event) => setAddress({ ...address, city: event.target.value })}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label className="label" htmlFor="country">
                    Country
                  </label>
                  <input
                    id="country"
                    required
                    autoComplete="country-name"
                    value={address.country}
                    onChange={(event) => setAddress({ ...address, country: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="postalCode">
                    Postal code
                  </label>
                  <input
                    id="postalCode"
                    required
                    autoComplete="postal-code"
                    value={address.postalCode}
                    onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
                  />
                </div>
              </div>
            </fieldset>
          ) : null}

          {step === "payment" ? (
            <fieldset className="fieldset">
              <legend>Card (test number)</legend>
              <div className="field">
                <label className="label" htmlFor="cardName">
                  Name on card
                </label>
                <input
                  id="cardName"
                  autoComplete="cc-name"
                  value={card.name}
                  onChange={(event) => setCard({ ...card, name: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="cardNumber">
                  Card number
                </label>
                <input
                  id="cardNumber"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="4242 4242 4242 4242"
                  value={card.number}
                  onChange={(event) => setCard({ ...card, number: formatCardNumber(event.target.value) })}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label className="label" htmlFor="cardExpiry">
                    Expiry
                  </label>
                  <input
                    id="cardExpiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={card.expiry}
                    onChange={(event) => setCard({ ...card, expiry: formatExpiry(event.target.value) })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="cardCvc">
                    Security code
                  </label>
                  <input
                    id="cardCvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={card.cvc}
                    onChange={(event) => setCard({ ...card, cvc: digitsOnly(event.target.value).slice(0, 4) })}
                  />
                </div>
              </div>
              <p className="form-note">
                Payment is simulated. 4242 4242 4242 4242 is Stripe's published test number: nothing is
                charged, the details stay in this page, and only the last four digits appear on the review
                step. Do not enter a real card.
              </p>
            </fieldset>
          ) : null}

          {step === "review" ? (
            <div className="review-panel">
              <h2 className="summary-title">Check the details</h2>
              <dl className="review-list">
                <div>
                  <dt>Ship to</dt>
                  <dd>
                    {address.line1}
                    <br />
                    {address.city}, {address.postalCode}
                    <br />
                    {address.country}
                  </dd>
                </div>
                <div>
                  <dt>Card</dt>
                  <dd className="mono">
                    {card.name} ending {digitsOnly(card.number).slice(-4)}
                  </dd>
                </div>
                <div>
                  <dt>Items</dt>
                  <dd>{lines.reduce((sum, line) => sum + line.quantity, 0)}</dd>
                </div>
              </dl>
              <button type="button" className="btn btn-quiet" onClick={() => setStep("address")}>
                Edit address
              </button>
            </div>
          ) : null}

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="buy">
            {step === "review" ? (
              <button type="button" className="btn btn-primary" disabled={placing} onClick={placeOrder}>
                {placing ? "Placing order…" : `Place order · ${formatMoney(total)}`}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                Continue to {steps[stepIndex + 1]?.label.toLowerCase()}
              </button>
            )}
            <button type="button" className="btn btn-quiet" onClick={goBack}>
              {stepIndex === 0 ? "Back to cart" : "Back"}
            </button>
          </div>
          {IS_DEMO ? (
            <p className="form-note">
              Demo build: no payment is taken and the order exists only in this browser tab.
            </p>
          ) : null}
        </div>

        <aside className="summary" aria-label="Order summary">
          <h2 className="summary-title">Order summary</h2>
          <ul className="summary-items">
            {lines.map((line) => (
              <li key={keyFor(line)}>
                <span>
                  {line.name}
                  {line.variant ? <span className="summary-variant"> · {line.variant}</span> : null} × {line.quantity}
                </span>
                <span className="mono">{formatMoney(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-total">
            <span>Total</span>
            <span className="mono">{formatMoney(total)}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
