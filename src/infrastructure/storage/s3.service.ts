import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { readFileSync, unlinkSync } from 'fs';
import { extname } from 'path';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  // private readonly s3: S3Client;
  private readonly s3Internal: S3Client;
  private readonly s3Public: S3Client;

  constructor() {
    this.s3Internal = new S3Client({
      region: process.env.MINIO_REGION,
      endpoint: process.env.MINIO_ENDPOINT,
      credentials: {
        accessKeyId: process.env.MINIO_ACCESS_KEY!,
        secretAccessKey: process.env.MINIO_SECRET_KEY!,
      },
      forcePathStyle: true,
    });

    this.s3Public = new S3Client({
      region: process.env.MINIO_REGION,
      endpoint: process.env.MINIO_PUBLIC_URL,
      credentials: {
        accessKeyId: process.env.MINIO_ACCESS_KEY!,
        secretAccessKey: process.env.MINIO_SECRET_KEY!,
      },
      forcePathStyle: true,
    });
    // this.s3 = new S3Client({
    //   region: process.env.MINIO_REGION,
    //   endpoint: process.env.MINIO_ENDPOINT,
    //   credentials: {
    //     accessKeyId: process.env.MINIO_ACCESS_KEY as string,
    //     secretAccessKey: process.env.MINIO_SECRET_KEY as string,
    //   },
    //   forcePathStyle: true,
    // });
  }

  // async uploadFile(
  //   localPath: string,
  //   folder: string,
  //   filename: string,
  // ): Promise<string> {
  //   const fileContent = readFileSync(localPath);
  //   const extension = extname(filename).slice(1);
  //   const mimeType = `image/${extension}`;

  //   const command = new PutObjectCommand({
  //     Bucket: process.env.MINIO_BUCKET,
  //     Key: `${folder}/${filename}`,
  //     Body: fileContent,
  //     ContentType: mimeType,
  //   });

  //   await this.s3.send(command);
  //   unlinkSync(localPath);

  //   return `${folder}/${filename}`;
  // }

  // async getPresignedUrl(filename: string): Promise<string> {
  //   const command = new GetObjectCommand({
  //     Bucket: process.env.MINIO_BUCKET,
  //     Key: `${filename}`,
  //   });

  //   const rawUrl = await getSignedUrl(this.s3, command, {
  //     expiresIn: 3600,
  //   });

  //   const publicUrl = rawUrl.replace(
  //     process.env.MINIO_ENDPOINT as string,
  //     process.env.MINIO_PUBLIC_URL as string,
  //   );

  //   return publicUrl;
  // }

  // async getPresignedUrl(filename: string): Promise<string> {
  //   const command = new GetObjectCommand({
  //     Bucket: process.env.MINIO_BUCKET,
  //     Key: `${filename}`,
  //   });

  //   const url: string = await getSignedUrl(this.s3, command, {
  //     expiresIn: 3600,
  //   });
  //   return url;
  // }

  async uploadFile(
    localPath: string,
    folder: string,
    filename: string,
  ): Promise<string> {
    const fileContent = readFileSync(localPath);
    const extension = extname(filename).slice(1);
    const mimeType = `image/${extension}`;

    const command = new PutObjectCommand({
      Bucket: process.env.MINIO_BUCKET,
      Key: `${folder}/${filename}`,
      Body: fileContent,
      ContentType: mimeType,
    });

    await this.s3Internal.send(command);
    unlinkSync(localPath);

    return `${folder}/${filename}`;
  }

  async getPresignedUrl(filename: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: process.env.MINIO_BUCKET,
      Key: filename,
    });

    const url = await getSignedUrl(this.s3Public, command, {
      expiresIn: 3600,
    });

    return url;
  }
}
