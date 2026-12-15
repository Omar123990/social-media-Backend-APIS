class authResolver {
  constructor() {}

  resolve(parent :unknown, args: { name: string; age: number }) {
    return {
      name: args.name,
      age: args.age,
    };
  }
}

export const authResolverInstance = new authResolver();