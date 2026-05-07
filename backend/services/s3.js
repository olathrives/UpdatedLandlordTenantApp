import AWS from 'aws-sdk'

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
})

export async function uploadFile(bucket, key, fileBuffer, contentType) {
  try {
    const params = {
      Bucket: bucket,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: 'private'
    }
    const result = await s3.upload(params).promise()
    return result.Location
  } catch (err) {
    console.error('S3 upload error:', err)
    throw err
  }
}

export async function downloadFile(bucket, key) {
  try {
    const params = { Bucket: bucket, Key: key }
    const data = await s3.getObject(params).promise()
    return data.Body
  } catch (err) {
    console.error('S3 download error:', err)
    throw err
  }
}

export async function deleteFile(bucket, key) {
  try {
    const params = { Bucket: bucket, Key: key }
    await s3.deleteObject(params).promise()
  } catch (err) {
    console.error('S3 delete error:', err)
    throw err
  }
}

export function getSignedUrl(bucket, key, expiresIn = 3600) {
  const params = { Bucket: bucket, Key: key, Expires: expiresIn }
  return s3.getSignedUrl('getObject', params)
}

export default { uploadFile, downloadFile, deleteFile, getSignedUrl }
