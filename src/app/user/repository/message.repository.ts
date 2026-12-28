import { injectable } from "tsyringe";
import { abstractRepository } from "../../../lib/db/acbstract.repository";
import { IMessage } from "../interface/message.interface";
import { Message } from "../model/message.model";

@injectable()
export class MessageRepository extends abstractRepository<IMessage>{
constructor(){
    super(Message)
}
}