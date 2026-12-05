import { BadGatewayException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import { GeocodingService } from "./geocoding.service.js";

const WARSAW = { latitude: 52.2297, longitude: 21.0122 };

const nominatimFound = {
  address: { city: "Warszawa", road: "Marszałkowska", house_number: "28" },
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe("GeocodingService", () => {
  const fetchMock = vi.fn<typeof fetch>();
  const config = {
    get: vi.fn((key: string) =>
      key === "NOMINATIM_BASE_URL"
        ? "https://nominatim.test"
        : "khrumko-pizza-test",
    ),
  } as unknown as ConfigService<EnvironmentVariables, true>;
  let service: GeocodingService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    service = new GeocodingService(config);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("asks Nominatim for the house-level address and maps it", async () => {
    fetchMock.mockResolvedValue(jsonResponse(nominatimFound));

    const result = await service.reverse(WARSAW);

    expect(result.address).toEqual({
      city: "Warszawa",
      street: "Marszałkowska",
      house: "28",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect((url as URL).href).toBe(
      "https://nominatim.test/reverse?format=jsonv2&lat=52.2297&lon=21.0122&zoom=18&layer=address&addressdetails=1",
    );
    expect(init?.headers).toEqual({ "User-Agent": "khrumko-pizza-test" });
  });

  it("returns a null address when there is no house number", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ address: { city: "Warszawa", road: "Marszałkowska" } }),
    );

    await expect(service.reverse(WARSAW)).resolves.toMatchObject({
      address: null,
    });
  });

  it("answers a nearby point from the cache without calling Nominatim", async () => {
    fetchMock.mockResolvedValue(jsonResponse(nominatimFound));

    const first = await service.reverse(WARSAW);
    const second = await service.reverse({
      latitude: 52.229701,
      longitude: 21.012201,
    });

    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("calls Nominatim again for a point outside the cache key", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(jsonResponse(nominatimFound)),
    );

    await service.reverse(WARSAW);
    const second = service.reverse({ latitude: 52.2298, longitude: 21.0122 });
    await vi.advanceTimersByTimeAsync(1000);
    await second;

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("waits a second between two Nominatim requests", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(jsonResponse(nominatimFound)),
    );

    await service.reverse(WARSAW);
    const second = service.reverse({ latitude: 50.0614, longitude: 19.9366 });

    await vi.advanceTimersByTimeAsync(999);
    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);
    await second;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("throws 502 and caches nothing when Nominatim fails", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 503));

    await expect(service.reverse(WARSAW)).rejects.toThrow(BadGatewayException);

    fetchMock.mockResolvedValueOnce(jsonResponse(nominatimFound));
    const retry = service.reverse(WARSAW);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(retry).resolves.toMatchObject({
      address: { house: "28" },
    });
  });

  it("throws 502 when Nominatim is unreachable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(service.reverse(WARSAW)).rejects.toThrow(BadGatewayException);
  });
});
