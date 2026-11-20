import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";

import { UserResponseDto } from "./dto/user-response.dto.js";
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
