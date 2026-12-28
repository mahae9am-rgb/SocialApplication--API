import { container } from "tsyringe";
import { UserRepository } from "../repository/user.repository";
import { TOKENS } from "../../../lib/di/token";
import { userNotExist } from "../../auth/error";
import { graphqlAuthGuard } from "../../../lib/guard/auth.guard";

const userRepo = container.resolve<UserRepository>(TOKENS.UserRepository)

export const GraphqlUserResolver = async function (parent: unknown, args: unknown, context: any) {
    const payload = graphqlAuthGuard(context)
    const user = await userRepo.getOne({ _id: payload.sub as string })
    if (!user) throw userNotExist
    return user
}