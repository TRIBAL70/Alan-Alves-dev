import { describe, expect, it, vi } from "vitest";
import { createIntakeClient, intakeUrl, validateIntake } from "./site-intake";
const base = "https://sky-api.alan-alves.com";
const contact = { name: "Cliente Teste", email: "teste@example.com", phone: "", interest: "Site", consent: true };
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
describe("Site CRM intake", () => {
  it("allows only the configured official HTTPS origin", () => {
    expect(intakeUrl(base)).toBe(base);
    expect(intakeUrl("http://sky-api.alan-alves.com")).toBeNull();
    expect(intakeUrl(base + ".example.com")).toBeNull();
    expect(intakeUrl(base + "/another")).toBeNull();
    expect(intakeUrl(undefined)).toBeNull();
  });
  it("requires consent and usable contact details", () => {
    expect(() => validateIntake({...contact, consent:false})).toThrow();
    expect(() => validateIntake({...contact, email:"", phone:""})).toThrow();
    expect(validateIntake({...contact, phone:"(51) 99999-9999"}).phone).toBe("51999999999");
  });
  it("reuses the session after an unconfirmed delivery and suppresses duplicate sends", async () => {
    const mock = vi.fn<typeof fetch>().mockResolvedValueOnce(json({token:"test-token"})).mockResolvedValueOnce(json({},503)).mockResolvedValueOnce(json({received:true},202));
    const send = createIntakeClient(base, mock);
    await expect(send(contact)).rejects.toThrow();
    await expect(send(contact)).resolves.toBeUndefined();
    await expect(send(contact)).resolves.toBeUndefined();
    expect(mock).toHaveBeenCalledTimes(3);
    expect(mock.mock.calls[2]?.[0]).toBe(base + "/v1/leads");
    expect(mock.mock.calls[2]?.[1]?.headers).toMatchObject({Authorization:"Bearer test-token"});
  });
  it("does not claim receipt without a positive confirmation", async () => {
    const mock = vi.fn<typeof fetch>().mockResolvedValueOnce(json({token:"test-token"})).mockResolvedValueOnce(json({received:false}));
    await expect(createIntakeClient(base,mock)(contact)).rejects.toThrow();
  });
  it("sends no data if consent is absent", async () => {
    const mock = vi.fn<typeof fetch>();
    await expect(createIntakeClient(base,mock)({...contact, consent:false})).rejects.toThrow();
    expect(mock).not.toHaveBeenCalled();
  });
});
