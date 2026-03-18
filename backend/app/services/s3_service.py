import boto3
from botocore.exceptions import NoCredentialsError, ClientError
from app.core.config import settings

# Initialize S3 client
s3_client = boto3.client(
    's3',
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    region_name=settings.AWS_REGION
)


def upload_file_to_s3(file_data: bytes, file_name: str, content_type: str = None) -> str:
    """
    Upload file data to S3 bucket.

    Args:
        file_data: Binary file data
        file_name: Name/path for the file in S3
        content_type: MIME type of the file

    Returns:
        S3 URL of the uploaded file
    """
    try:
        put_extra_args = {}
        if content_type:
            put_extra_args['ContentType'] = content_type

        s3_client.put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=file_name,
            Body=file_data,
            **put_extra_args
        )

        # Generate S3 URL
        s3_url = f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/{file_name}"
        return s3_url

    except NoCredentialsError:
        raise Exception("AWS credentials not found")
    except ClientError as e:
        raise Exception(f"S3 upload error: {e}")


def get_s3_file_url(file_name: str) -> str:
    """
    Generate S3 URL for a file.

    Args:
        file_name: Name/path of the file in S3

    Returns:
        S3 URL of the file
    """
    return f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/{file_name}"


def delete_file_from_s3(file_name: str) -> bool:
    """
    Delete a file from S3 bucket.

    Args:
        file_name: Name/path of the file to delete

    Returns:
        True if deletion successful, False otherwise
    """
    try:
        s3_client.delete_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=file_name
        )
        return True
    except ClientError as e:
        print(f"S3 deletion error: {e}")
        return False


def generate_presigned_url(file_name: str, expiration: int = 3600) -> str:
    """
    Generate a presigned URL for temporary access to a file.

    Args:
        file_name: Name/path of the file in S3
        expiration: URL expiration time in seconds

    Returns:
        Presigned URL
    """
    try:
        url = s3_client.generate_presigned_url(
            'get_object',
            Params={
                'Bucket': settings.S3_BUCKET_NAME,
                'Key': file_name
            },
            ExpiresIn=expiration
        )
        return url
    except ClientError as e:
        print(f"Error generating presigned URL: {e}")
        return None
