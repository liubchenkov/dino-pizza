import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";

import { SavedAddressResponseDto } from "./dto/saved-address-response.dto.js";
import { UserResponseDto } from "./dto/user-response.dto.js";
import { SavedAddress } from "./saved-address.embeddable.js";
import { User } from "./user.entity.js";
import { UserMapper } from "./user.mapper.js";

describe("UserMapper", () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await MikroORM.init(
      createOrmConfig("postgresql://unused@localhost/unused"),
    );
  });

  afterAll(async () => {
    await orm.close();
  });

  function makeUser(data: Partial<User> = {}): User {
    return orm.em.fork().create(User, {
      email: "vlad@mail.com",
      firstname: "Vlad",
      ...data,
    });
  }

  describe("toResponse", () => {
    it("returns exactly the public fields", () => {
      const user = makeUser();

      const result = UserMapper.toResponse(user);

      expect(result).toStrictEqual(
        Object.assign(new UserResponseDto(), {
          id: user.id,
          email: "vlad@mail.com",
          firstname: "Vlad",
          middlename: null,
          lastname: null,
          phone: null,
          city: null,
          avatarUrl: null,
          address: null,
        }),
      );
    });

    it("maps the saved address to exactly its public fields", () => {
      const user = makeUser({
        address: Object.assign(new SavedAddress(), {
          city: "Warszawa",
          street: "Marszałkowska",
          house: "28",
          latitude: 52.2297,
          longitude: 21.0122,
          entrance: "2",
          doorCode: null,
          floor: "5",
          apartment: null,
          courierComment: "Call me",
        }),
      });

      const result = UserMapper.toResponse(user);

      expect(result.address).toStrictEqual(
        Object.assign(new SavedAddressResponseDto(), {
          city: "Warszawa",
          street: "Marszałkowska",
          house: "28",
          latitude: 52.2297,
          longitude: 21.0122,
          entrance: "2",
          doorCode: null,
          floor: "5",
          apartment: null,
          courierComment: "Call me",
        }),
      );
    });

    it("never exposes the password hash", () => {
      const user = makeUser({ passwordHash: "$argon2id$secret" });

      const result = UserMapper.toResponse(user);

      expect(result).not.toHaveProperty("passwordHash");
      expect(JSON.stringify(result)).not.toContain("$argon2id$secret");
    });
  });

  describe("toResponseArray", () => {
    it("maps every user in the list, keeping the order", () => {
      const first = makeUser({ email: "first@mail.com" });
      const second = makeUser({ email: "second@mail.com" });

      const result = UserMapper.toResponseArray([first, second]);

      expect(result).toEqual([
        expect.any(UserResponseDto),
        expect.any(UserResponseDto),
      ]);
      expect(result.map((user) => user.email)).toEqual([
        "first@mail.com",
        "second@mail.com",
      ]);
    });

    it("never exposes password hashes in the list", () => {
      const users = [
        makeUser({ email: "first@mail.com", passwordHash: "$argon2id$one" }),
        makeUser({ email: "second@mail.com", passwordHash: "$argon2id$two" }),
      ];

      const result = UserMapper.toResponseArray(users);

      expect(JSON.stringify(result)).not.toContain("$argon2id$");
    });

    it("returns an empty array for an empty list", () => {
      expect(UserMapper.toResponseArray([])).toEqual([]);
    });
  });
});
