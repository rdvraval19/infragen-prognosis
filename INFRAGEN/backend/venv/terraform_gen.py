def generate_vpc_terraform(resource):
    """Generate Terraform code for VPC"""
    resource_name = resource["name"].replace("-", "_")
    
    # NEW: Get auto-fix properties
    flow_logs_enabled = resource.get("flow_logs_enabled", False)
    
    code = f'''
resource "aws_vpc" "{resource_name}" {{
  cidr_block           = "{resource["cidr"]}"
  enable_dns_hostnames = true
  enable_dns_support   = true
  
  tags = {{
    Name = "{resource["name"]}"
    ManagedBy = "Terraform"
  }}
}}
'''
    
    # NEW: Add VPC Flow Logs if enabled
    if flow_logs_enabled:
        code += f'''
resource "aws_flow_log" "{resource_name}_flow_log" {{
  vpc_id          = aws_vpc.{resource_name}.id
  traffic_type    = "ALL"
  iam_role_arn    = aws_iam_role.flow_log_role.arn
  log_destination = aws_cloudwatch_log_group.flow_log_group.arn
  
  tags = {{
    Name = "{resource["name"]}-flow-logs"
  }}
}}

resource "aws_cloudwatch_log_group" "flow_log_group" {{
  name              = "/aws/vpc/flow-logs"
  retention_in_days = 7
}}

resource "aws_iam_role" "flow_log_role" {{
  name = "vpc-flow-log-role"
  
  assume_role_policy = jsonencode({{
    Version = "2012-10-17"
    Statement = [{{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {{
        Service = "vpc-flow-logs.amazonaws.com"
      }}
    }}]
  }})
}}
'''
    
    return code
    """Generate Terraform code for VPC"""
    resource_name = resource["name"].replace("-", "_")
    
    code = f'''
resource "aws_vpc" "{resource_name}" {{
  cidr_block = "{resource["cidr"]}"
  
  tags = {{
    Name = "{resource["name"]}"
  }}
}}
'''
    return code


def generate_subnet_terraform(resource):
    """Generate Terraform code for Subnet"""
    resource_name = resource["name"].replace("-", "_")
    
    code = f'''
resource "aws_subnet" "{resource_name}" {{
  vpc_id            = aws_vpc.main_vpc.id
  cidr_block        = "{resource["cidr"]}"
  availability_zone = "us-east-1a"
  
  map_public_ip_on_launch = {"true" if resource["subnet_type"] == "public" else "false"}
  
  tags = {{
    Name = "{resource["name"]}"
    Type = "{resource["subnet_type"]}"
  }}
}}
'''
    return code


def generate_ec2_terraform(resource):
    """Generate Terraform code for EC2"""
    
    # Get subnet reference and convert to Terraform naming
    subnet_id = resource.get("subnet_id", "subnet-1")
    subnet_reference = subnet_id.replace("-", "_")
    
    # NEW: Get auto-fix properties
    ebs_encrypted = resource.get("ebs_encrypted", False)
    restricted_sg = resource.get("restricted_sg", False)
    auto_fixed = resource.get("auto_fixed", False)
    
    resource_name = resource["name"].replace("-", "_")
    
    # NEW: Add comment if auto-fixed
    code = ''
    if auto_fixed:
        code += f'# EC2 Instance - Auto-Fixed: Moved to private subnet\n'
    
    code += f'''
resource "aws_instance" "{resource_name}" {{
  ami           = "ami-0c55b159cbfafe1f0"  # Amazon Linux 2
  instance_type = "{resource["instance_type"]}"
  subnet_id     = aws_subnet.{subnet_reference}.id
  
'''
    
    # NEW: Add security group if restricted
    if restricted_sg:
        code += f'  vpc_security_group_ids = [aws_security_group.{resource_name}_sg.id]\n'
    else:
        code += f'  vpc_security_group_ids = [aws_security_group.web_sg.id]\n'
    
    # NEW: Add EBS encryption block
    code += f'''
  root_block_device {{
    volume_type = "gp3"
    volume_size = 20
    encrypted   = {str(ebs_encrypted).lower()}
  }}
  
  tags = {{
    Name = "{resource["name"]}"
  }}
}}
'''
    
    # NEW: Add restricted security group if needed
    if restricted_sg and resource.get("ingress_rules"):
        code += f'''
resource "aws_security_group" "{resource_name}_sg" {{
  name        = "{resource["name"]}-sg"
  description = "Restricted security group for {resource["name"]}"
  vpc_id      = aws_vpc.main_vpc.id
  
'''
        for rule in resource["ingress_rules"]:
            port = rule.get("port", 443)
            protocol = rule.get("protocol", "tcp")
            cidr = rule.get("cidr", "10.0.0.0/8")
            code += f'''  ingress {{
    from_port   = {port}
    to_port     = {port}
    protocol    = "{protocol}"
    cidr_blocks = ["{cidr}"]
    description = "Restricted access"
  }}
  
'''
        
        code += f'''  egress {{
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  tags = {{
    Name = "{resource["name"]}-sg"
  }}
}}
'''
    else:
        # Keep original web_sg code
        code += f'''
resource "aws_security_group" "web_sg" {{
  name        = "web-security-group"
  description = "Allow web traffic"
  vpc_id      = aws_vpc.main_vpc.id
  
  ingress {{
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  ingress {{
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  egress {{
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }}
}}
'''
    
    return code
    """Generate Terraform code for EC2"""
    
    # Get subnet reference and convert to Terraform naming
    subnet_id = resource.get("subnet_id", "subnet-1")
    
    # Find the actual subnet name from infrastructure
    # For now, we'll derive it from the ID
    subnet_reference = subnet_id.replace("-", "_")
    
    # Also need to find actual subnet name (public-subnet-1 -> public_subnet_1)
    # We'll handle this in the main function
    
    resource_name = resource["name"].replace("-", "_")
    
    code = f'''
resource "aws_instance" "{resource_name}" {{
  ami           = "ami-0c55b159cbfafe1f0"  # Amazon Linux 2
  instance_type = "{resource["instance_type"]}"
  subnet_id     = aws_subnet.{subnet_reference}.id
  
  tags = {{
    Name = "{resource["name"]}"
  }}
  
  # Security group allowing HTTP/HTTPS
  vpc_security_group_ids = [aws_security_group.web_sg.id]
}}

resource "aws_security_group" "web_sg" {{
  name        = "web-security-group"
  description = "Allow web traffic"
  vpc_id      = aws_vpc.main_vpc.id
  
  ingress {{
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  ingress {{
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  egress {{
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }}
}}
'''
    return code


def generate_rds_terraform(resource):
    """Generate Terraform code for RDS"""
    
    subnet_id = resource.get("subnet_id", "subnet-1")
    subnet_reference = subnet_id.replace("-", "_")
    resource_name = resource["name"].replace("-", "_")
    
    # NEW: Get auto-fix properties
    encrypted = resource.get("encrypted", False)
    storage_encrypted = resource.get("storage_encrypted", False)
    backup_retention = resource.get("backup_retention_period", 0)
    backup_window = resource.get("backup_window", None)
    
    code = f'''
resource "aws_db_instance" "{resource_name}" {{
  identifier        = "{resource["name"]}"
  engine            = "{resource["engine"]}"
  engine_version    = "14.0"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  storage_type      = "gp3"
  
  db_name  = "mydb"
  username = "admin"
  password = "changeme123"  # Use AWS Secrets Manager in production
  
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.db_sg.id]
  
  # NEW: Encryption configuration
  storage_encrypted = {str(storage_encrypted or encrypted).lower()}
'''
    
    # NEW: Add KMS key if encrypted
    if storage_encrypted or encrypted:
        code += f'  kms_key_id        = aws_kms_key.rds_key.arn\n'
    
    # NEW: Add backup configuration
    if backup_retention > 0:
        code += f'''
  # Automated backups configured
  backup_retention_period = {backup_retention}
'''
        if backup_window:
            code += f'  backup_window          = "{backup_window}"\n'
        code += f'  maintenance_window     = "sun:05:00-sun:06:00"\n'
    
    code += f'''
  skip_final_snapshot = true
  publicly_accessible = false
  
  tags = {{
    Name = "{resource["name"]}"
  }}
}}
'''
    
    # NEW: Add KMS key resource if encrypted
    if storage_encrypted or encrypted:
        code += f'''
resource "aws_kms_key" "rds_key" {{
  description             = "KMS key for RDS encryption"
  deletion_window_in_days = 10
  enable_key_rotation     = true
  
  tags = {{
    Name = "rds-encryption-key"
  }}
}}
'''
    
    # Continue with subnet group and security group...
    code += f'''
resource "aws_db_subnet_group" "main" {{
  name       = "main-db-subnet-group"
  subnet_ids = [aws_subnet.{subnet_reference}.id]
  
  tags = {{
    Name = "Main DB subnet group"
  }}
}}

resource "aws_security_group" "db_sg" {{
  name        = "db-security-group"
  description = "Allow database traffic"
  vpc_id      = aws_vpc.main_vpc.id
  
  ingress {{
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]  # Only from VPC
  }}
  
  tags = {{
    Name = "db-security-group"
  }}
}}
'''
    
    return code
    """Generate Terraform code for RDS"""
    
    subnet_id = resource.get("subnet_id", "subnet-1")
    subnet_reference = subnet_id.replace("-", "_")
    
    resource_name = resource["name"].replace("-", "_")
    
    code = f'''
resource "aws_db_instance" "{resource_name}" {{
  identifier        = "{resource["name"]}"
  engine            = "{resource["engine"]}"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  
  db_name  = "mydb"
  username = "admin"
  password = "changeme123"  # Use AWS Secrets Manager in production
  
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.db_sg.id]
  
  storage_encrypted = {"true" if resource.get("encrypted", False) else "false"}
  skip_final_snapshot = true
  
  tags = {{
    Name = "{resource["name"]}"
  }}
}}

resource "aws_db_subnet_group" "main" {{
  name       = "main-db-subnet-group"
  subnet_ids = [aws_subnet.{subnet_reference}.id]
  
  tags = {{
    Name = "Main DB subnet group"
  }}
}}

resource "aws_security_group" "db_sg" {{
  name        = "db-security-group"
  description = "Allow database traffic"
  vpc_id      = aws_vpc.main_vpc.id
  
  ingress {{
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]  # Only from VPC
  }}
}}
'''
    return code


def generate_load_balancer_terraform(resource):
    """Generate Terraform code for Load Balancer"""
    
    # Convert subnet IDs to Terraform references
    subnet_refs = []
    for sid in resource["subnet_ids"]:
        subnet_ref = sid.replace("-", "_")
        subnet_refs.append(f'aws_subnet.{subnet_ref}.id')
    
    subnet_refs_str = ", ".join(subnet_refs)
    resource_name = resource["name"].replace("-", "_")
    
    code = f'''
resource "aws_lb" "{resource_name}" {{
  name               = "{resource["name"]}"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.lb_sg.id]
  subnets            = [{subnet_refs_str}]
  
  tags = {{
    Name = "{resource["name"]}"
  }}
}}

resource "aws_security_group" "lb_sg" {{
  name        = "lb-security-group"
  description = "Allow HTTP/HTTPS for load balancer"
  vpc_id      = aws_vpc.main_vpc.id
  
  ingress {{
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  ingress {{
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }}
  
  egress {{
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }}
}}
'''
    return code


def get_subnet_name_from_id(infrastructure, subnet_id):
    """Helper function to get actual subnet name from ID"""
    for resource in infrastructure["resources"]:
        if resource["id"] == subnet_id:
            return resource["name"].replace("-", "_")
    return subnet_id.replace("-", "_")


def generate_terraform(infrastructure):
    """Generate complete Terraform configuration"""
    
    # Header
    terraform_code = '''# Generated Infrastructure as Code
# Provider: AWS

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

'''
    
    # Create a mapping of subnet IDs to names for proper referencing
    subnet_map = {}
    for resource in infrastructure["resources"]:
        if resource["type"] == "subnet":
            subnet_map[resource["id"]] = resource["name"].replace("-", "_")
    
    # Generate code for each resource
    for resource in infrastructure["resources"]:
        
        # Update subnet references in EC2 and RDS before generating
        if resource["type"] in ["ec2", "rds"]:
            subnet_id = resource.get("subnet_id")
            if subnet_id and subnet_id in subnet_map:
                # Store the actual terraform reference name
                resource["_tf_subnet_ref"] = subnet_map[subnet_id]
            else:
                # Fallback
                resource["_tf_subnet_ref"] = subnet_id.replace("-", "_") if subnet_id else "subnet_1"
        
        if resource["type"] == "vpc":
            terraform_code += generate_vpc_terraform(resource)
        elif resource["type"] == "subnet":
            terraform_code += generate_subnet_terraform(resource)
        elif resource["type"] == "ec2":
            # Use the mapped subnet reference
            original_subnet = resource.get("subnet_id")
            resource["subnet_id"] = resource["_tf_subnet_ref"]
            terraform_code += generate_ec2_terraform(resource)
            resource["subnet_id"] = original_subnet  # Restore
        elif resource["type"] == "rds":
            # Use the mapped subnet reference
            original_subnet = resource.get("subnet_id")
            resource["subnet_id"] = resource["_tf_subnet_ref"]
            terraform_code += generate_rds_terraform(resource)
            resource["subnet_id"] = original_subnet  # Restore
        elif resource["type"] == "load_balancer":
            terraform_code += generate_load_balancer_terraform(resource)
    
    return terraform_code


# Test function
if __name__ == "__main__":
    from parser import parse_text
    
    desc = "Create VPC with public EC2 and private RDS database"
    print(f"📝 Parsing: {desc}\n")
    
    infra = parse_text(desc)
    terraform = generate_terraform(infra)
    
    print("🏗️ Generated Terraform:\n")
    print(terraform)