import { EntityRepository } from "@mikro-orm/postgresql";

/**
 * Base for all repositories: brings back `persist`/`remove`/`flush`, which MikroORM v6+
 * removed from `EntityRepository` (https://mikro-orm.io/docs/repositories).
 * Lets services save data without touching the EntityManager directly.
 */
export abstract class BaseRepository<
  T extends object,
> extends EntityRepository<T> {
  persist(entity: T | T[]): this {
    this.em.persist(entity);
    return this;
  }

  remove(entity: T | T[]): this {
    this.em.remove(entity);
    return this;
  }

  async flush(): Promise<void> {
    await this.em.flush();
  }
}
