import { injectable } from "tsyringe";
import { abstractRepository } from "../../../lib/db/acbstract.repository";
import { IGroup } from "../interface/group.interface";
import { Group } from "../model/group.model";
@injectable()
export class GroupRepository extends abstractRepository<IGroup>{
    constructor(){
        super(Group)
    }
  async find(filter: Record<string, any>) {
  return await Group.find(filter);
}

}