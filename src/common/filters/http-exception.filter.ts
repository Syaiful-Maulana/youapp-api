import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    console.error('Unhandled Exception:', exception); // ✅ Tambahkan ini!

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let code = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    const data = null;

    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      code = exception.getStatus();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null && 'message' in res) {
        const safeRes = res as Record<string, unknown>;

        const msg = safeRes['message'];
        const err = safeRes['error'];

        message = Array.isArray(msg)
          ? (msg[0] as string)
          : (msg as string) || (err as string);
      }
    }

    response.status(code).json({
      meta: {
        code,
        message,
      },
      data,
    });
  }
}

// @Catch()
// export class AllExceptionsFilter implements ExceptionFilter {
//   catch(exception: unknown, host: ArgumentsHost) {
//     const ctx = host.switchToHttp();
//     const response = ctx.getResponse<Response>();

//     let code = HttpStatus.INTERNAL_SERVER_ERROR;
//     let message = 'Internal server error';
//     const data = null;

//     if (exception instanceof HttpException) {
//       const res = exception.getResponse();
//       code = exception.getStatus();

//       if (typeof res === 'string') {
//         message = res;
//       } else if (typeof res === 'object' && res !== null && 'message' in res) {
//         const safeRes = res as Record<string, unknown>;

//         const msg = safeRes['message'];
//         const err = safeRes['error'];

//         message = Array.isArray(msg)
//           ? (msg[0] as string)
//           : (msg as string) || (err as string);
//       }
//     }

//     response.status(code).json({
//       meta: {
//         code,
//         message,
//       },
//       data,
//     });
//   }
// }
