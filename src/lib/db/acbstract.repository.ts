import { DeleteResult, HydratedDocument, model, Model ,QueryFilter,QueryOptions,Types } from "mongoose";
import { userDocument } from "../../app/user/model/user.model";
import { PopulateOptions } from "mongoose";

 export abstract class abstractRepository<T>{
   protected constructor(private readonly model:Model<T>)
    {}

    async create(data:Partial<T>):Promise<HydratedDocument<T>>{
        return this.model.create(data)

    }

    async update(filter:QueryFilter<T>,newData:QueryFilter<T>,options?:QueryOptions<T>):Promise<HydratedDocument<T>|null>{
       return this.model.findOneAndUpdate(filter,newData,options)
    }

    async delete(filter:QueryFilter<T>):Promise<DeleteResult>{
       return this.model.deleteOne(filter)
    }

    async getOne(filter:QueryFilter<T>,populate?: PopulateOptions | PopulateOptions[]):Promise<HydratedDocument<T> | null>{
      return this.model.findOne(filter)
    }
}
