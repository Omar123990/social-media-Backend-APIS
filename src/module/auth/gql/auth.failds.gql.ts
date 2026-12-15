import { authArgs } from "./auth.args.gql";
import { authResolverInstance } from "./auth.resolver";
import { authType } from "./auth.types.gql";

class GQLFailed {
  constructor() {}

  welcome() {
    sayHi: {
      type: authType;
      args: authArgs;
      resolve: authResolverInstance.resolve;
    }
  }
}

export const gqlFailed = new GQLFailed();
